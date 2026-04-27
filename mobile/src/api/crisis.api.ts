import { api } from "./client";

export type CrisisLevel = "none" | "low" | "moderate" | "high";

export interface CrisisHelpline {
  region: string;
  name: string;
  number: string;
  url?: string;
}

export interface CrisisAssessment {
  level: CrisisLevel;
  matched: string[];
  suggestion: string;
  helplines: CrisisHelpline[];
}

export async function analyzeText(text: string): Promise<CrisisAssessment> {
  const { data } = await api.post<CrisisAssessment>("/crisis/analyze", { text });
  return data;
}

export interface TrustedContact {
  name: string;
  phone?: string;
  email?: string;
}

export async function getTrustedContact(): Promise<TrustedContact | null> {
  const { data } = await api.get<{ trustedContact: TrustedContact | null }>("/crisis/trusted-contact");
  return data.trustedContact;
}

export async function setTrustedContact(c: TrustedContact): Promise<TrustedContact> {
  const { data } = await api.put<{ trustedContact: TrustedContact }>("/crisis/trusted-contact", c);
  return data.trustedContact;
}

export async function getHelplines(): Promise<CrisisHelpline[]> {
  const { data } = await api.get<{ helplines: CrisisHelpline[] }>("/crisis/helplines");
  return data.helplines;
}
