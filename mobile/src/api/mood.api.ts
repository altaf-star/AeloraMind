import { api } from "./client";

export interface MoodLog {
  id: string;
  moodScore: 1 | 2 | 3 | 4 | 5;
  emoji: string;
  note?: string | null;
  tags: string[];
  date: string;
}

export interface MoodInsights {
  weeklyAverage: number | null;
  monthlyAverage: number | null;
  trend: "improving" | "declining" | "stable";
  streak: number;
  bestDay: { date: string; score: number; emoji: string } | null;
  worstDay: { date: string; score: number; emoji: string } | null;
  series: { date: string; score: number; emoji: string }[];
}

export async function logMood(input: {
  moodScore: number;
  emoji: string;
  note?: string;
  tags?: string[];
}): Promise<MoodLog> {
  const { data } = await api.post<MoodLog>("/mood", input);
  return data;
}

export async function getHistory(days = 30): Promise<{ logs: MoodLog[] }> {
  const { data } = await api.get("/mood/history", { params: { days } });
  return data;
}

export async function getInsights(): Promise<MoodInsights> {
  const { data } = await api.get<MoodInsights>("/mood/insights");
  return data;
}
