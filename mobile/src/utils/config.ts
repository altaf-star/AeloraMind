import Constants from "expo-constants";

/**
 * Resolves API endpoints in this order:
 *   1. EXPO_PUBLIC_* env vars (preferred — see `.env.example`)
 *   2. `extra` block from app.json (a sane default for local dev)
 */
const extra = (Constants.expoConfig?.extra ?? {}) as { apiUrl?: string; wsUrl?: string };

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || extra.apiUrl || "http://localhost:4000/api/v1";

export const WS_URL =
  process.env.EXPO_PUBLIC_WS_URL || extra.wsUrl || "http://localhost:4000";
