import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { languageInstruction, SAFETY_RULES } from "../_shared/lang.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

const LEVELS = ['Emergency', 'Urgent', 'SeeClinician', 'MonitorAtHome'] as const;

const TOOL = {
  type: 'function',
  function: {
    name: 'triage_result',
    description: 'Return a structured, non-diagnostic triage assessment.',
    parameters: {
      type: 'object',
      properties: {
        triage_level: { type: 'string', enum: LEVELS },
        summary: { type: 'string', description: '2-4 simple sentences, no confirmed diagnosis.' },
        possible_considerations: { type: 'array', items: { type: 'string' }, description: 'Max 3, phrased as "may be consistent with".' },
        recommended_next_steps: { type: 'array', items: { type: 'string' } },
        warning_signs: { type: 'array', items: { type: 'string' }, description: 'Signs that mean seek care urgently.' },
        confidence: { type: 'string', enum: ['low', 'moderate', 'high'] },
        disclaimer: { type: 'string' },
      },
      required: ['triage_level', 'summary', 'possible_considerations', 'recommended_next_steps', 'warning_signs', 'confidence', 'disclaimer'],
      additionalProperties: false,
    },
  },
};

function toText(r: any): string {
  const list = (title: string, items: string[]) => items?.length ? `\n\n**${title}**\n${items.map((i) => `- ${i}`).join('\n')}` : '';
  return `${r.summary}${list('Possible considerations', r.possible_considerations)}${list('Recommended next steps', r.recommended_next_steps)}${list('Warning signs', r.warning_signs)}\n\n_${r.disclaimer}_`;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!lovableApiKey) return json({ error: 'AI service is not configured.' }, 500);

    const authHeader = req.headers.get('Authorization') ?? '';
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      auth: { persistSession: false },
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return json({ error: 'Your session has expired. Please sign in again.' }, 401);

    const body = await req.json().catch(() => null);
    if (!body) return json({ error: 'Invalid request.' }, 400);

    const symptoms = String(body.symptoms ?? '').slice(0, 3000);
    const bodyMap = body.bodyMap;
    const vitals = body.vitals ?? {};
    if (!symptoms.trim() && !bodyMap) return json({ error: 'Please describe your symptoms or select a body area.' }, 400);

    const userPrompt = [
      `Symptoms: ${symptoms || 'not described'}`,
      bodyMap ? `Body area: ${bodyMap.regionLabel ?? bodyMap.region} (layer: ${bodyMap.layer ?? 'skin'}), pain severity ${bodyMap.severity ?? body.severity ?? '?'}/10` : null,
      body.severity && !bodyMap ? `Severity: ${body.severity}/10` : null,
      body.onset ? `Onset: ${body.onset}` : null,
      body.age ? `Age: ${body.age}` : null,
      body.sex ? `Sex: ${body.sex}` : null,
      Object.keys(vitals).length ? `Vitals (SIMULATED demo readings, not real measurements): ${JSON.stringify(vitals)}` : null,
    ].filter(Boolean).join('\n');

    const systemPrompt = `You are NeuLife triage guidance. Classify urgency into exactly one of: Emergency, Urgent, SeeClinician, MonitorAtHome, and explain simply.${SAFETY_RULES}${languageInstruction(body.language)}
The triage_level value must stay in English (one of the enum values); all other text in the reply language.`;

    const aiResp = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${lovableApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
        tools: [TOOL],
        tool_choice: { type: 'function', function: { name: 'triage_result' } },
      }),
    });

    if (!aiResp.ok) {
      console.error('AI gateway error:', aiResp.status, await aiResp.text());
      if (aiResp.status === 429) return json({ error: 'Too many requests. Please wait a moment and try again.' }, 429);
      if (aiResp.status === 402) return json({ error: 'AI credits exhausted. Please try again later.' }, 402);
      return json({ error: 'AI service temporarily unavailable. Please retry.' }, 502);
    }

    const data = await aiResp.json().catch(() => null);
    const args = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    let result: any;
    try { result = typeof args === 'string' ? JSON.parse(args) : args; } catch { result = null; }
    if (!result || !LEVELS.includes(result.triage_level) || !result.summary) {
      console.error('Malformed AI triage output', JSON.stringify(data).slice(0, 500));
      return json({ error: 'The AI returned an unreadable result. Please retry.' }, 502);
    }
    for (const k of ['possible_considerations', 'recommended_next_steps', 'warning_signs']) {
      if (!Array.isArray(result[k])) result[k] = [];
    }

    const text = toText(result);

    if (body.hcid) {
      const { error } = await supabase.from('health_events').insert({
        hcid: body.hcid, event_type: 'triage', summary: symptoms.slice(0, 500),
        payload: { structured: result, input: { symptoms, bodyMap, vitals } }, source: 'ai_triage',
      });
      if (error) console.error('Event storage error:', error.message);
    }

    return json({ success: true, structured: result, triage_level: result.triage_level, result: text, triage: text, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('Triage error:', error);
    return json({ error: 'Something went wrong. Please retry.' }, 500);
  }
});
