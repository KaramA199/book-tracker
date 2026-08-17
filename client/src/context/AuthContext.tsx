import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as authApi from "@/api/auth";
import * as usersApi from "@/api/users";
import { getToken, onTokenChange } from "@/api/tokenStore";
import type { User } from "@/types";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, displayName?: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function restore() {
      if (!getToken()) {
        setIsLoading(false);
        return;
      }
      try {
        const me = await usersApi.getMe();
        if (!cancelled) setUserState(me);
      } catch {
        if (!cancelled) setUserState(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => onTokenChange((token) => {
    if (!token) setUserState(null);
  }), []);

  async function login(email: string, password: string) {
    const me = await authApi.login(email, password);
    setUserState(me);
  }

  async function signup(email: string, password: string, displayName?: string) {
    const me = await authApi.signup(email, password, displayName);
    setUserState(me);
  }

  async function logout() {
    await authApi.logout();
    setUserState(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, setUser: setUserState }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
