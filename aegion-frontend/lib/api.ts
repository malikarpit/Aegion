import axios from "axios";

// ── API Base URL ──
// Uses NEXT_PUBLIC_API_URL from environment, falling back to local dev server.
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Auth Token Keys ──
const TOKEN_KEY = "aegion_auth_token";
const REFRESH_KEY = "aegion_refresh_token";

/**
 * Get stored auth token.
 * Uses localStorage (client-side) for JWT persistence.
 */
export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

/** Store auth tokens after login. */
export function setStoredTokens(accessToken: string, refreshToken?: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, accessToken);
  if (refreshToken) {
    localStorage.setItem(REFRESH_KEY, refreshToken);
  }
}

/** Clear auth tokens on logout. */
export function clearStoredTokens(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

// ── Request Interceptor ──
// Attaches JWT Authorization header and optional custom API key.
api.interceptors.request.use(
  (config) => {
    // 1. JWT from stored auth
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 2. Custom API Key (Client-Side Override)
    // Stored by user in the Settings page. Never stored in our backend.
    if (typeof window !== "undefined") {
      const customKey = localStorage.getItem("aegion_custom_key");
      if (customKey) {
        config.headers["X-Aegion-Custom-Key"] = customKey;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ──
// Handles 401 (expired/revoked token) by clearing auth and redirecting to login.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.warn(
        "401 Unauthorized — token revoked or expired. Clearing auth."
      );
      clearStoredTokens();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
