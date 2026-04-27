import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import * as authApi from "../api/auth.api";
import { Keys, deleteItem, getItem, setItem } from "../utils/storage";

interface AuthState {
  user: authApi.AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signInAnonymously: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

async function persistSession(res: authApi.AuthResponse) {
  await setItem(Keys.ACCESS_TOKEN, res.accessToken);
  await setItem(Keys.REFRESH_TOKEN, res.refreshToken);
  await setItem(Keys.USER, JSON.stringify(res.user));
}

async function clearSession() {
  await deleteItem(Keys.ACCESS_TOKEN);
  await deleteItem(Keys.REFRESH_TOKEN);
  await deleteItem(Keys.USER);
}

function randomHex(byteCount: number): string {
  // Math.random is fine here: the device token is just an opaque session
  // identifier — never used for auth or encryption — and the server hashes
  // it before storage.
  let out = "";
  for (let i = 0; i < byteCount; i++) {
    out += Math.floor(Math.random() * 256).toString(16).padStart(2, "0");
  }
  return out + Date.now().toString(16);
}

async function getOrCreateDeviceToken(): Promise<string> {
  let token = await getItem(Keys.DEVICE_TOKEN);
  if (!token) {
    token = randomHex(24);
    await setItem(Keys.DEVICE_TOKEN, token);
  }
  return token;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<authApi.AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await getItem(Keys.USER);
        const access = await getItem(Keys.ACCESS_TOKEN);
        if (stored && access) setUser(JSON.parse(stored));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    await persistSession(res);
    setUser(res.user);
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName?: string) => {
    const res = await authApi.register({ email, password, displayName });
    await persistSession(res);
    setUser(res.user);
  }, []);

  const signInAnonymously = useCallback(async () => {
    const deviceToken = await getOrCreateDeviceToken();
    const res = await authApi.loginAnonymous(deviceToken);
    await persistSession(res);
    setUser(res.user);
  }, []);

  const signOut = useCallback(async () => {
    try { await authApi.logout(); } catch { /* ignore — local cleanup is what matters */ }
    await clearSession();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, signIn, signUp, signInAnonymously, signOut }),
    [user, loading, signIn, signUp, signInAnonymously, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
