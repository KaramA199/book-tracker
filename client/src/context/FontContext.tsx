import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "./AuthContext";
import * as usersApi from "@/api/users";
import { DEFAULT_FONT } from "@/lib/fonts";

const STORAGE_KEY = "book-tracker-font";

function applyFont(font: string) {
  document.documentElement.setAttribute("data-font", font);
}

interface FontContextValue {
  font: string;
  setFont: (font: string) => void;
}

const FontContext = createContext<FontContextValue | null>(null);

export function FontProvider({ children }: { children: ReactNode }) {
  const { user, setUser } = useAuth();
  const [font, setFontState] = useState<string>(() => localStorage.getItem(STORAGE_KEY) ?? DEFAULT_FONT);

  // Same pattern as ThemeContext: only reconcile from the server value when it *changes*,
  // never re-derive from local `font` state, or a manual setFont() gets stomped by this
  // effect re-reading the not-yet-updated user.fontPreference before the PATCH resolves.
  useEffect(() => {
    if (user?.fontPreference) {
      setFontState((current) => (user.fontPreference !== current ? user.fontPreference : current));
    }
  }, [user?.fontPreference]);

  useEffect(() => {
    applyFont(font);
    localStorage.setItem(STORAGE_KEY, font);
  }, [font]);

  function setFont(next: string) {
    setFontState(next);
    if (user) {
      usersApi.updateMe({ fontPreference: next }).then(setUser).catch(() => {});
    }
  }

  return <FontContext.Provider value={{ font, setFont }}>{children}</FontContext.Provider>;
}

export function useFont(): FontContextValue {
  const ctx = useContext(FontContext);
  if (!ctx) throw new Error("useFont must be used within a FontProvider");
  return ctx;
}
