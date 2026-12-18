"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import api, { getStoredToken, setStoredTokens, clearStoredTokens } from "./api";

/* ══════════════════════════════════════════════════════════════
   AUTH CONTEXT — JWT-based authentication via Aegion backend.
   
   Replaces previous Firebase auth dependency.
   Tokens are stored in localStorage and attached via api.ts interceptor.
   Login/signup hit the backend /api/v1/auth/* endpoints directly.
   ══════════════════════════════════════════════════════════════ */

interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  workspaceId: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  getToken: () => Promise<string | null>;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // ── Restore session from stored token on mount ──
  useEffect(() => {
    const token = getStoredToken();
    if (token) {
      // Validate token by fetching user profile
      api
        .get("/auth/me")
        .then((res) => {
          setUser({
            id: res.data.user_id ?? res.data.id,
            email: res.data.email,
            displayName: res.data.display_name ?? res.data.name ?? null,
            workspaceId: res.data.workspace_id ?? "default",
          });
        })
        .catch(() => {
          // Token expired or invalid — clear it
          clearStoredTokens();
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      clearError();
      try {
        const res = await api.post("/auth/login", { email, password });
        setStoredTokens(res.data.access_token, res.data.refresh_token);
        setUser({
          id: res.data.user?.user_id ?? res.data.user?.id ?? email,
          email: res.data.user?.email ?? email,
          displayName: res.data.user?.display_name ?? null,
          workspaceId: res.data.user?.workspace_id ?? "default",
        });
        router.push("/");
      } catch (err: unknown) {
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 401) {
          setError("Invalid email or password");
        } else if (status === 429) {
          setError("Too many attempts. Please try again later");
        } else {
          setError("Failed to sign in. Please try again");
        }
      }
    },
    [clearError, router]
  );

  const signUpWithEmail = useCallback(
    async (email: string, password: string, displayName: string) => {
      clearError();
      try {
        const res = await api.post("/auth/register", {
          email,
          password,
          display_name: displayName,
        });
        setStoredTokens(res.data.access_token, res.data.refresh_token);
        setUser({
          id: res.data.user?.user_id ?? res.data.user?.id ?? email,
          email: res.data.user?.email ?? email,
          displayName,
          workspaceId: res.data.user?.workspace_id ?? "default",
        });
        router.push("/");
      } catch (err: unknown) {
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 409) {
          setError("An account with this email already exists");
        } else {
          setError("Failed to create account. Please try again");
        }
      }
    },
    [clearError, router]
  );

  const resetPassword = useCallback(
    async (email: string) => {
      clearError();
      try {
        await api.post("/auth/reset-password", { email });
      } catch {
        setError("Failed to send reset email. Please try again");
      }
    },
    [clearError]
  );

  const signOut = useCallback(async () => {
    try {
      await api.post("/auth/logout").catch(() => {
        /* best-effort server-side revocation */
      });
    } finally {
      clearStoredTokens();
      setUser(null);
      router.push("/login");
    }
  }, [router]);

  const getToken = useCallback(async () => {
    return getStoredToken();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signInWithEmail,
        signUpWithEmail,
        resetPassword,
        signOut,
        getToken,
        error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
