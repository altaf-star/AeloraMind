import { api } from "./client";

export interface AuthUser {
  id: string;
  email?: string;
  anonymous: boolean;
  displayName?: string;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export async function register(input: {
  email: string;
  password: string;
  displayName?: string;
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/register", input);
  return data;
}

export async function login(input: { email: string; password: string }): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/login", input);
  return data;
}

export async function loginAnonymous(deviceToken: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/anonymous", { deviceToken });
  return data;
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}
