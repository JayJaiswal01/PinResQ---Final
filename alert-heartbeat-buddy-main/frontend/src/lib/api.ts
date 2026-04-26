import axios, { AxiosError } from "axios";

/**
 * Axios client configured for the PinResQ Spring Boot backend.
 * Set VITE_API_URL in your env (e.g. http://localhost:8080) to point at it.
 *
 * Until the backend is running, requests will fail and the app falls back
 * to the local mock layer in `src/lib/mock-backend.ts`.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
  timeout: 10_000,
});

const TOKEN_KEY = "pinresq_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

export function isNetworkOrServerDown(err: unknown): boolean {
  if (!(err instanceof AxiosError)) return false;
  return !err.response || (err.response.status >= 500 && err.response.status < 600);
}
