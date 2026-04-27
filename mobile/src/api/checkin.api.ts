import { api } from "./client";

export interface CheckinOption {
  index: number;
  label: string;
  isCrisis: boolean;
}

export interface CheckinQuestion {
  id: string;
  prompt: string;
  options: CheckinOption[];
}

export interface CheckinOutcome {
  id: string;
  title: string;
  summary: string;
  suggestions: string[];
  cta?: { label: string; route: string };
  topThemes: string[];
}

export interface CheckinSummary {
  id: string;
  title: string;
  summary: string;
  topThemes: string[];
  questionCount: number;
  completedAt: string;
}

export type CheckinStep =
  | { sessionId: string; kind: "question"; question: CheckinQuestion; progress: number }
  | { sessionId: string; kind: "outcome"; outcome: CheckinOutcome; isCrisis: boolean };

export async function startCheckin(): Promise<CheckinStep> {
  const { data } = await api.post<CheckinStep>("/checkin/start");
  return data;
}

export async function answerCheckin(input: {
  sessionId: string;
  questionId: string;
  optionIndex: number;
}): Promise<CheckinStep> {
  const { data } = await api.post<CheckinStep>("/checkin/answer", input);
  return data;
}

export async function abandonCheckin(sessionId: string): Promise<void> {
  await api.post(`/checkin/${sessionId}/abandon`);
}

export async function recentCheckins(): Promise<{ sessions: CheckinSummary[] }> {
  const { data } = await api.get<{ sessions: CheckinSummary[] }>("/checkin/recent");
  return data;
}
