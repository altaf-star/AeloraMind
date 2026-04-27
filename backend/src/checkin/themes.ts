/**
 * The state vector dimensions tracked across a check-in session.
 * Every question's options nudge one or more of these.
 *
 * Grouped semantically — feel free to add more, the selector and outcome
 * engine read this list dynamically.
 */
export const THEMES = [
  // ─── Mood / affect ─────────────────────────────────────────
  "anxiety",
  "sadness",
  "anger",
  "numbness",
  "irritability",
  "shame",
  "guilt",
  "loneliness",
  "fear",

  // ─── Symptoms / body ───────────────────────────────────────
  "sleep",          // sleep is suffering
  "appetite",       // eating is off
  "energy",         // exhaustion / fatigue
  "focus",          // can't concentrate
  "tension",        // physical tension, tight chest, headaches
  "racing_mind",

  // ─── Life domains ──────────────────────────────────────────
  "work_school",
  "money",
  "family",
  "romantic",
  "friends",
  "identity",       // who am i / belonging
  "body_image",
  "grief",          // loss
  "purpose",        // meaning / direction

  // ─── Coping & habits ───────────────────────────────────────
  "avoidance",
  "isolation",
  "doomscroll",
  "substance",
  "overwork",
  "people_pleasing",

  // ─── Cognitive patterns ────────────────────────────────────
  "catastrophizing",
  "all_or_nothing",
  "self_blame",
  "mind_reading",
  "should_statements",

  // ─── Strengths / resources ─────────────────────────────────
  "hope",
  "support",
  "agency",         // sense of control / can-do

  // ─── Safety ────────────────────────────────────────────────
  "passive_si",     // passive suicidal ideation ("would be better off")
  "active_si",      // active suicidal ideation
  "self_harm",
] as const;

export type Theme = (typeof THEMES)[number];

/** Default zero-state for a brand new session. */
export function emptyState(): Record<Theme, number> {
  return Object.fromEntries(THEMES.map((t) => [t, 0])) as Record<Theme, number>;
}

/**
 * The "stage" of a session — the selector uses this to bias which kind of
 * question to ask next.
 *
 * - opener     : first 1-2 questions, broad
 * - explore    : drilling into the highest-activated themes
 * - deepen     : zooming into one specific theme
 * - resolution : ready to surface an outcome
 */
export type Stage = "opener" | "explore" | "deepen" | "resolution";
