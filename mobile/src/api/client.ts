import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { API_URL } from "../utils/config";
import { Keys, getItem, setItem, deleteItem } from "../utils/storage";

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const api = axios.create({
  baseURL: API_URL,
  // 45s is generous: covers Render free-tier cold starts (~30s) without
  // letting genuinely-stuck requests hang too long. Drop to 15s once the
  // backend is on a paid plan and never sleeps.
  timeout: 45_000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(async (config) => {
  const token = await getItem(Keys.ACCESS_TOKEN);
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = await getItem(Keys.REFRESH_TOKEN);
  if (!refreshToken) return null;
  try {
    const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
    await setItem(Keys.ACCESS_TOKEN, data.accessToken);
    if (data.refreshToken) await setItem(Keys.REFRESH_TOKEN, data.refreshToken);
    return data.accessToken as string;
  } catch {
    await deleteItem(Keys.ACCESS_TOKEN);
    await deleteItem(Keys.REFRESH_TOKEN);
    return null;
  }
}

api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    if (!original || error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }
    original._retry = true;
    refreshPromise = refreshPromise ?? refreshAccessToken();
    const newToken = await refreshPromise;
    refreshPromise = null;
    if (!newToken) return Promise.reject(error);
    original.headers = original.headers ?? {};
    original.headers.Authorization = `Bearer ${newToken}`;
    return api(original);
  },
);
