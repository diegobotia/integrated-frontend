"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const FONT_SIZES = [12, 16, 20, 24] as const;
type FontSize = (typeof FONT_SIZES)[number];
const DEFAULT_FONT_SIZE: FontSize = 16;

interface SettingsContextValue {
  darkMode: boolean;
  toggleDarkMode: () => void;
  fontSize: FontSize;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  canIncrease: boolean;
  canDecrease: boolean;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState<boolean>(() => readStored("settings:darkMode", false));
  const [fontSize, setFontSize] = useState<FontSize>(() => {
    const stored = readStored<number>("settings:fontSize", DEFAULT_FONT_SIZE);
    if ((FONT_SIZES as readonly number[]).includes(stored)) {
      return stored as FontSize;
    }

    // Normaliza valores antiguos al escalón más cercano de 25%.
    const nearest = FONT_SIZES.reduce((closest, candidate) =>
      Math.abs(candidate - stored) < Math.abs(closest - stored) ? candidate : closest,
    FONT_SIZES[0]);
    return nearest as FontSize;
  });

  // Apply dark class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("settings:darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  // Apply font-size to <html> (scales all rem-based Tailwind utilities)
  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}px`;
    localStorage.setItem("settings:fontSize", JSON.stringify(fontSize));
  }, [fontSize]);

  const toggleDarkMode = useCallback(() => setDarkMode((d) => !d), []);

  const currentIndex = FONT_SIZES.indexOf(fontSize);
  const canIncrease = currentIndex < FONT_SIZES.length - 1;
  const canDecrease = currentIndex > 0;

  const increaseFontSize = useCallback(() => {
    setFontSize((prev) => {
      const idx = FONT_SIZES.indexOf(prev);
      return idx < FONT_SIZES.length - 1 ? FONT_SIZES[idx + 1] : prev;
    });
  }, []);

  const decreaseFontSize = useCallback(() => {
    setFontSize((prev) => {
      const idx = FONT_SIZES.indexOf(prev);
      return idx > 0 ? FONT_SIZES[idx - 1] : prev;
    });
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        darkMode,
        toggleDarkMode,
        fontSize,
        increaseFontSize,
        decreaseFontSize,
        canIncrease,
        canDecrease,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
