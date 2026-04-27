import axios, { AxiosInstance } from "axios";
import { env } from "../config/env";
import { logger } from "../utils/logger";

export interface AnalysisResult {
  sentiment: { label: "positive" | "neutral" | "negative"; score: number };
  emotion: { label: string; score: number };
  intent: string;
  crisis: { level: "none" | "low" | "moderate" | "high"; matched: string[] };
}

export interface ChatReplyResult {
  reply: string;
  followUpQuestion?: string;
  emotion: string;
  crisis: AnalysisResult["crisis"];
  disclaimer: string;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

class AIService {
  private http: AxiosInstance;

  constructor() {
    this.http = axios.create({
      baseURL: env.AI_SERVICE_URL,
      timeout: env.AI_SERVICE_TIMEOUT_MS,
      headers: { "Content-Type": "application/json" },
    });
  }

  async analyze(text: string): Promise<AnalysisResult> {
    try {
      const { data } = await this.http.post<AnalysisResult>("/analyze", { text });
      return data;
    } catch (err) {
      logger.warn(`AI analyze failed, using fallback: ${(err as Error).message}`);
      return this.fallbackAnalysis(text);
    }
  }

  async chat(message: string, history: ChatTurn[], userContext?: string): Promise<ChatReplyResult> {
    try {
      const { data } = await this.http.post<ChatReplyResult>("/chat", {
        message,
        history,
        user_context: userContext,
      });
      return data;
    } catch (err) {
      logger.warn(`AI chat failed, using fallback: ${(err as Error).message}`);
      return this.fallbackChat(message);
    }
  }

  async journalInsights(content: string): Promise<{ emotion: string; insights: string[]; themes: string[] }> {
    try {
      const { data } = await this.http.post("/journal/insights", { content });
      return data;
    } catch (err) {
      logger.warn(`AI journal insights failed: ${(err as Error).message}`);
      return { emotion: "neutral", insights: [], themes: [] };
    }
  }

  /** Returned when the AI service is offline so the app keeps working. */
  private fallbackAnalysis(text: string): AnalysisResult {
    return {
      sentiment: { label: "neutral", score: 0 },
      emotion: { label: "neutral", score: 0 },
      intent: "general",
      crisis: { level: "none", matched: [] },
    };
  }

  private fallbackChat(message: string): ChatReplyResult {
    return {
      reply:
        "I'm here with you. I'm having trouble reaching my deeper reasoning right now, " +
        "but I want you to know what you're feeling matters. Can you tell me a little more about what's on your mind?",
      followUpQuestion: "What's the strongest feeling that's coming up for you right now?",
      emotion: "neutral",
      crisis: { level: "none", matched: [] },
      disclaimer:
        "Aelora Mind is an AI companion, not a licensed therapist. If you're in crisis please contact a local helpline.",
    };
  }
}

export const aiService = new AIService();
