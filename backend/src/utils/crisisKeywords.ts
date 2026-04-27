/**
 * First-pass crisis lexicon used for fast client-side and middleware checks.
 * The authoritative classifier lives in the AI service; this list is a
 * defense-in-depth tripwire so we never miss an obvious signal.
 */
export const CRISIS_KEYWORDS: readonly string[] = [
  "suicide",
  "kill myself",
  "kill me",
  "end my life",
  "ending my life",
  "want to die",
  "wanna die",
  "don't want to live",
  "dont want to live",
  "no reason to live",
  "hopeless",
  "worthless",
  "self harm",
  "self-harm",
  "hurt myself",
  "cutting myself",
  "overdose",
  "jump off",
];

const PATTERN = new RegExp(
  CRISIS_KEYWORDS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"),
  "i",
);

export function detectCrisisKeyword(text: string): { matched: boolean; term?: string } {
  const m = PATTERN.exec(text || "");
  return m ? { matched: true, term: m[0].toLowerCase() } : { matched: false };
}
