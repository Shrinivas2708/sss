"use client";
/**
 * Drop-in replacement for next-auth's useSession / signIn / signOut.
 * Wrap your app with <AuthProvider> in providers.tsx.
 *
 * Usage (mirrors next-auth):
 *   const { data: session, status } = useSession();
 *   await signIn({ email, password });
 *   signOut();
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authApi, tokenStore } from "./api-client";

type User = { id: string; email: string; name: string; image?: string };
type Session = { user: User } | null;
type Status = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  data: Session;
  status: Status;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Session>(null);
  const [status, setStatus] = useState<Status>("loading");

  const refreshUser = useCallback(async () => {
    const token = tokenStore.get();
    if (!token) {
      setData(null);
      setStatus("unauthenticated");
      return;
    }
    try {
      const user = await authApi.me();
      setData({ user });
      setStatus("authenticated");
    } catch {
      tokenStore.remove();
      setData(null);
      setStatus("unauthenticated");
    }
  }, []);

  // On mount — restore session from stored token
  useEffect(() => { refreshUser(); }, [refreshUser]);

  const signIn = async (email: string, password: string) => {
    try {
      const res = await authApi.login(email, password);
      tokenStore.set(res.token);
      setData({ user: res.user });
      setStatus("authenticated");
      return {};
    } catch (err: any) {
      return { error: err.message };
    }
  };

  const signOut = () => {
    tokenStore.remove();
    setData(null);
    setStatus("unauthenticated");
  };

  return (
    <AuthContext.Provider value={{ data, status, signIn, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useSession must be used within AuthProvider");
  return { data: ctx.data, status: ctx.status };
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
