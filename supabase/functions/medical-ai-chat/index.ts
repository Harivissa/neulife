import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { languageInstruction, SAFETY_RULES } from "../_shared/lang.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const SYSTEM_PROMPT = `You are NeuLife Health Assistant, a calm, friendly health guidance assistant for people with no medical background.

HOW TO RESPOND:
- Be conversational and specific to what the user said. Never give generic repeated answers.
- When symptoms are vague, ask 2-4 short, relevant follow-up questions (location, duration, character, severity 1-10, associated symptoms like fever, vomiting, vision changes, weakness) and briefly say why you ask.
- Once you have enough context, explain possibilities in simple language, give safe next steps (self-care, when to see a clinician, when it is urgent).
- Keep replies concise (under ~180 words) unless the user asks for more.
- Clearly separate general information from medical advice.
${SAFETY_RULES}

When giving a health assessment or guidance, end with a one-line disclaimer: "This is guidance, not a medical diagnosis. Please consult a healthcare professional for proper evaluation." (in the reply language).`;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

type Msg = { role: 'user' | 'assistant'; content: string };

function sanitize(list: unknown): Msg[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((m: any) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-20)
    .map((m: any) => ({ role: m.role, content: m.content.slice(0, 4000) }));
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!lovableApiKey) return json({ error: 'AI service is not configured.' }, 500);

    const body = await req.json().catch(() => null);
    if (!body) return json({ error: 'Invalid request.' }, 400);

    // Accept both { messages } and { message, conversationHistory }
    let messages = sanitize(body.messages);
    if (messages.length === 0 && typeof body.message === 'string' && body.message.trim()) {
      messages = [...sanitize(body.conversationHistory), { role: 'user', content: body.message.slice(0, 4000) }];
    }
    if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
      return json({ error: 'A message is required.' }, 400);
    }

    const wantStream = body.stream !== false;

    const aiResp = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${lovableApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'system', content: SYSTEM_PROMPT + languageInstruction(body.language) }, ...messages],
        stream: wantStream,
      }),
    });

    if (!aiResp.ok) {
      const errText = await aiResp.text();
      console.error('AI gateway error:', aiResp.status, errText);
      if (aiResp.status === 429) return json({ error: 'Too many requests. Please wait a moment and try again.' }, 429);
      if (aiResp.status === 402) return json({ error: 'AI credits exhausted. Please try again later.' }, 402);
      if (aiResp.status === 403) return json({ error: 'AI access is currently blocked for this workspace.' }, 403);
      return json({ error: 'AI service temporarily unavailable. Please retry.' }, 502);
    }

    if (wantStream) {
      return new Response(aiResp.body, { headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' } });
    }

    const data = await aiResp.json().catch(() => null);
    const text = data?.choices?.[0]?.message?.content;
    if (typeof text !== 'string' || !text.trim()) {
      return json({ error: 'The AI returned an empty response. Please retry.' }, 502);
    }
    return json({ response: text.trim() });
  } catch (error) {
    console.error('Medical AI Chat error:', error);
    return json({ error: 'Something went wrong. Please retry.' }, 500);
  }
});
