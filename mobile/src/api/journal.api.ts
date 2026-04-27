import { api } from "./client";

export interface JournalEntrySummary {
  id: string;
  title?: string;
  preview: string;
  source: "text" | "voice";
  detectedEmotion?: string;
  themes: string[];
  createdAt: string;
}

export interface JournalEntry extends Omit<JournalEntrySummary, "preview"> {
  content: string;
  insights: string[];
  updatedAt: string;
}

export async function createEntry(input: {
  title?: string;
  content: string;
  source?: "text" | "voice";
}): Promise<JournalEntry> {
  const { data } = await api.post<JournalEntry>("/journal", input);
  return data;
}

export async function listEntries(page = 1, limit = 20) {
  const { data } = await api.get<{
    page: number;
    limit: number;
    total: number;
    items: JournalEntrySummary[];
  }>("/journal", { params: { page, limit } });
  return data;
}

export async function getEntry(id: string): Promise<JournalEntry> {
  const { data } = await api.get<JournalEntry>(`/journal/${id}`);
  return data;
}

export async function deleteEntry(id: string): Promise<void> {
  await api.delete(`/journal/${id}`);
}
