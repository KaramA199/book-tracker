import { apiFetch } from "./client";
import { setToken } from "./tokenStore";
import type { User } from "@/types";

interface AuthResponse {
  token: string;
  user: User;
}

export async function signup(email: string, password: string, displayName?: string): Promise<User> {
  const data = await apiFetch<AuthResponse>("/api/auth/signup", {
    method: "POST",
    body: { email, password, displayName },
  });
  setToken(data.token);
  return data.user;
}

export async function login(email: string, password: string): Promise<User> {
  const data = await apiFetch<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
  setToken(data.token);
  return data.user;
}

export async function logout(): Promise<void> {
  try {
    await apiFetch<void>("/api/auth/logout", { method: "POST" });
  } finally {
    setToken(null);
  }
}
