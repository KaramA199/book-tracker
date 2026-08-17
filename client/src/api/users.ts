import { apiFetch } from "./client";
import type { User } from "@/types";

export function getMe(): Promise<User> {
  return apiFetch<User>("/api/users/me");
}

export function updateMe(
  data: { displayName?: string; themePreference?: string; fontPreference?: string },
): Promise<User> {
  return apiFetch<User>("/api/users/me", { method: "PATCH", body: data });
}

export function uploadAvatar(file: File): Promise<User> {
  const form = new FormData();
  form.append("avatar", file);
  return apiFetch<User>("/api/users/me/avatar", { method: "POST", body: form });
}
