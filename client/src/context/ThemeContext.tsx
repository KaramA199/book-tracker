import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "./AuthContext";
import * as usersApi from "@/api/users";

const STORAGE_KEY = "book-tracker-theme";

function resolveTheme(pref: string): "light" | "dark" {
  if (pref === "light" || pref === "dark") return pref;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(resolved: "light" | "dark") {
  document.documentElement.setAttribute("data-theme", resolved);
}

interface ThemeContextValue {
  theme: string;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: string) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { user, setUser } = useAuth();
  const [theme, setThemeState] = useState<string>(() => localStorage.getItem(STORAGE_KEY) ?? "system");

  // Once we know the logged-in user's saved preference, let it take over —
  // it's the cross-device source of truth, localStorage is just a pre-login/offline cache.
  // This must only re-run when the *server* value changes (e.g. on login), not on every local
  // theme change — otherwise a manual setTheme() gets immediately stomped by this effect
  // re-reading the still-stale user.themePreference from before the update request resolves.
  useEffect(() => {
    if (user?.themePreference) {
      setThemeState((current) => (user.themePreference !== current ? user.themePreference : current));
    }
  }, [user?.themePreference]);

  useEffect(() => {
    applyTheme(resolveTheme(theme));
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyTheme(resolveTheme("system"));
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [theme]);

  function setTheme(next: string) {
    setThemeState(next);
    if (user) {
      usersApi.updateMe({ themePreference: next }).then(setUser).catch(() => {});
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme: resolveTheme(theme), setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider");
  return ctx;
}
