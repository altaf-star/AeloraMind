/** Combines the question bank halves and re-exports the public surface. */
import { QUESTIONS, type Question, type Option, type Stage } from "./questions";
import { QUESTIONS_EXTENDED } from "./questions_extended";

export const ALL_QUESTIONS: Question[] = [...QUESTIONS, ...QUESTIONS_EXTENDED];

export type { Question, Option, Stage };
export { THEMES, emptyState } from "./themes";
export type { Theme } from "./themes";
export { OUTCOMES, type Outcome } from "./outcomes";
export { selectNextStep } from "./selector";
