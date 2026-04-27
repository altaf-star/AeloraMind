/**
 * Selector — given the current session state, decide whether to ask the next
 * question or surface an outcome. This is the brain of the guided check-in.
 *
 * Algorithm in plain language:
 *
 *   1. If the user picked a crisis option → end immediately with crisis outcome.
 *   2. If we've asked >= maxQuestions → end with the best-fitting outcome.
 *   3. If a high-priority outcome is now eligible AND we've asked enough
 *      questions → end with that outcome.
 *   4. Otherwise → pick the next question:
 *        a. Filter to questions we haven't asked AND whose `requires` is met
 *           AND whose `blocks` isn't violated.
 *        b. Score each candidate by overlap between its tags and the user's
 *           top-3 currently activated themes. Stage-aware bias (opener early,
 *           explore mid, deepen later, resolution near the end).
 *        c. Pick from the top-3 candidates *probabilistically* — that's what
 *           gives the system its "limitless" feel: two users with the same
 *           answers don't get the same next question.
 */
import { ALL_QUESTIONS } from "./index";
import type { Question, Stage } from "./questions";
import type { Theme } from "./themes";
import { OUTCOMES, pickOutcome, type Outcome } from "./outcomes";

const MIN_QUESTIONS_BEFORE_OUTCOME = 4;
const MAX_QUESTIONS = 12;
const SOFT_RESOLUTION_THRESHOLD = 8; // start preferring resolution-stage questions after this

export interface SessionState {
  scores: Record<string, number>;
  asked: string[];
  outcomeHints: string[];
  crisisFlag?: boolean;
}

export type NextStep =
  | { kind: "question"; question: Question; progress: number }
  | { kind: "outcome"; outcome: Outcome; topThemes: string[] };

export function selectNextStep(state: SessionState): NextStep {
  // 1) Crisis short-circuit
  if (state.crisisFlag) {
    const crisis = OUTCOMES.find((o) => o.id === "outcome_crisis")!;
    return { kind: "outcome", outcome: crisis, topThemes: topThemes(state.scores, 2) };
  }

  // 2) Hard cap
  if (state.asked.length >= MAX_QUESTIONS) {
    return outcomeStep(state);
  }

  // 3) Eligible high-priority outcome ready?
  if (state.asked.length >= MIN_QUESTIONS_BEFORE_OUTCOME) {
    const best = pickOutcome(state.scores, state.outcomeHints);
    // Only short-circuit if there's a real signal (not just the fallback at priority 10)
    if (best.priority >= 50) {
      return {
        kind: "outcome",
        outcome: best,
        topThemes: topThemes(state.scores, 2),
      };
    }
  }

  // 4) Pick the next question
  const candidates = ALL_QUESTIONS.filter((q) => isAvailable(q, state));
  if (candidates.length === 0) return outcomeStep(state);

  const stage = currentStage(state.asked.length);
  const topActive = topThemes(state.scores, 3);

  const scored = candidates
    .map((q) => ({ q, score: scoreCandidate(q, topActive, stage) }))
    .sort((a, b) => b.score - a.score);

  // Take the top 3, then weighted-random pick (top weight 3, then 2, then 1)
  const pool = scored.slice(0, 3);
  const picked = weightedPick(pool);

  return {
    kind: "question",
    question: picked.q,
    progress: state.asked.length / MAX_QUESTIONS,
  };
}

function outcomeStep(state: SessionState): NextStep {
  const outcome = pickOutcome(state.scores, state.outcomeHints);
  return { kind: "outcome", outcome, topThemes: topThemes(state.scores, 2) };
}

function isAvailable(q: Question, state: SessionState): boolean {
  if (state.asked.includes(q.id)) return false;
  if (q.requires?.length) {
    const anyMet = q.requires.some((t) => (state.scores[t] ?? 0) >= 2);
    if (!anyMet) return false;
  }
  if (q.blocks?.length) {
    const anyBlocked = q.blocks.some((t) => (state.scores[t] ?? 0) >= 4);
    if (anyBlocked) return false;
  }
  return true;
}

function currentStage(askedCount: number): Stage {
  if (askedCount === 0) return "opener";
  if (askedCount < 3) return "opener";
  if (askedCount < 6) return "explore";
  if (askedCount < SOFT_RESOLUTION_THRESHOLD) return "deepen";
  return "resolution";
}

const STAGE_WEIGHT: Record<Stage, Record<Stage, number>> = {
  opener:     { opener: 1.0, explore: 0.4, deepen: 0.0, resolution: 0.0 },
  explore:    { opener: 0.0, explore: 1.0, deepen: 0.6, resolution: 0.2 },
  deepen:     { opener: 0.0, explore: 0.5, deepen: 1.0, resolution: 0.5 },
  resolution: { opener: 0.0, explore: 0.1, deepen: 0.3, resolution: 1.2 },
};

function scoreCandidate(q: Question, topActive: Theme[], stage: Stage): number {
  // Tag overlap with the most active themes — earlier ranks weigh more.
  const tagWeights = topActive.map((_, i) => 3 - i); // [3, 2, 1]
  let tagScore = 0;
  for (let i = 0; i < topActive.length; i++) {
    if (q.tags.includes(topActive[i])) tagScore += tagWeights[i];
  }
  const stageWeight = STAGE_WEIGHT[stage][q.stage] ?? 0;
  // Small jitter so identical scores don't deterministically pick the same Q.
  return tagScore + stageWeight + Math.random() * 0.4;
}

function weightedPick<T>(pool: { q: T; score: number }[]): { q: T; score: number } {
  if (pool.length === 1) return pool[0];
  const weights = [3, 2, 1].slice(0, pool.length);
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[0];
}

function topThemes(scores: Record<string, number>, count: number): Theme[] {
  return (Object.entries(scores) as [Theme, number][])
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, count)
    .map(([k]) => k);
}

/** Apply an option's effects to the running state. */
export function applyOption(
  state: SessionState,
  questionId: string,
  effects: Partial<Record<Theme, number>> | undefined,
  outcomeHint: string | undefined,
  isCrisis: boolean | undefined,
): SessionState {
  const next: SessionState = {
    scores: { ...state.scores },
    asked: [...state.asked, questionId],
    outcomeHints: [...state.outcomeHints],
    crisisFlag: state.crisisFlag,
  };
  if (effects) {
    for (const [k, v] of Object.entries(effects)) {
      next.scores[k] = (next.scores[k] ?? 0) + (v ?? 0);
    }
  }
  if (outcomeHint && !next.outcomeHints.includes(outcomeHint)) {
    next.outcomeHints.push(outcomeHint);
  }
  if (isCrisis) next.crisisFlag = true;
  return next;
}
