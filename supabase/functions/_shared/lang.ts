export const LANGUAGE_NAMES: Record<string, string> = {
  en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil", kn: "Kannada",
  ml: "Malayalam", mr: "Marathi", gu: "Gujarati", bn: "Bengali", pa: "Punjabi",
  or: "Odia", as: "Assamese", ur: "Urdu", ar: "Arabic",
};

export function languageName(code?: string): string {
  if (!code) return "English";
  return LANGUAGE_NAMES[code.split("-")[0].toLowerCase()] ?? "English";
}

export function languageInstruction(code?: string): string {
  const name = languageName(code);
  return `\n\nLANGUAGE: Always reply in ${name}${name !== "English" ? ` using its native script` : ""}, written naturally (not a literal translation). Keep medicine names and numbers readable. The disclaimer must also be in ${name}.`;
}

export const SAFETY_RULES = `
SAFETY RULES (never break these):
- You are a health guidance assistant, NOT a doctor. Never claim to be one.
- Never give a confirmed diagnosis; say symptoms "may be consistent with" possibilities.
- Never prescribe medicines or give dosages. Never tell users to stop prescribed medicines.
- Never recommend dangerous self-treatment.
- Virtual/demo vitals in this app are SIMULATED, not real measurements — never treat them as real.
- If emergency signs appear (chest pain, trouble breathing, stroke signs, heavy bleeding, fainting, suicidal thoughts, severe allergic reaction), clearly and calmly tell the user to seek emergency care immediately.
- Do not be alarmist otherwise. Explain any medical term simply.`;
