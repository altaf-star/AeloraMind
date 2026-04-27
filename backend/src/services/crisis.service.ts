import { detectCrisisKeyword } from "../utils/crisisKeywords";
import { aiService } from "./ai.service";

export interface CrisisAssessment {
  level: "none" | "low" | "moderate" | "high";
  matched: string[];
  suggestion: string;
  helplines: { region: string; name: string; number: string; url?: string }[];
}

const HELPLINES: CrisisAssessment["helplines"] = [
  { region: "US", name: "988 Suicide & Crisis Lifeline", number: "988", url: "https://988lifeline.org" },
  { region: "UK", name: "Samaritans", number: "116 123", url: "https://www.samaritans.org" },
  { region: "IN", name: "iCall", number: "+91-9152987821", url: "https://icallhelpline.org" },
  { region: "CA", name: "Talk Suicide Canada", number: "1-833-456-4566", url: "https://talksuicide.ca" },
  { region: "AU", name: "Lifeline Australia", number: "13 11 14", url: "https://www.lifeline.org.au" },
  { region: "INTL", name: "Find a Helpline", number: "—", url: "https://findahelpline.com" },
];

export async function assessCrisis(text: string): Promise<CrisisAssessment> {
  const keyword = detectCrisisKeyword(text);
  const ai = await aiService.analyze(text);

  // Combine: AI level wins, but a hard keyword always lifts to at least "moderate".
  const aiLevel = ai.crisis.level;
  let level: CrisisAssessment["level"] = aiLevel;
  if (keyword.matched && (level === "none" || level === "low")) level = "moderate";

  const matched = Array.from(new Set([...(ai.crisis.matched || []), ...(keyword.term ? [keyword.term] : [])]));

  return {
    level,
    matched,
    suggestion: suggestionFor(level),
    helplines: HELPLINES,
  };
}

function suggestionFor(level: CrisisAssessment["level"]): string {
  switch (level) {
    case "high":
      return "Your safety matters most. Please reach out to a crisis line right now — you don't have to face this alone.";
    case "moderate":
      return "It sounds like you're going through something really heavy. Talking to a trained listener could help — would you consider it?";
    case "low":
      return "Some of what you wrote sounds painful. I'm here to listen, and a helpline is one tap away if you want extra support.";
    default:
      return "I'm here with you. Take your time.";
  }
}

export function listHelplines() {
  return HELPLINES;
}
