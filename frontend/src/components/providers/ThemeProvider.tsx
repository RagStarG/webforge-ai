"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type ThemePreset =
  | "lilac-meadow"
  | "framer-studio"
  | "forge-ember"
  | "cyber-obsidian"
  | "emerald-nexus"
  | "solar-crimson";

export interface ThemeOption {
  readonly id: ThemePreset;
  readonly label: string;
  readonly swatch: string;
}

export const THEME_OPTIONS: readonly ThemeOption[] = [
  {
    id: "lilac-meadow",
    label: "Lilac Meadow",
    swatch: "from-[#9a8cec] to-[#5f4fb8]",
  },
  {
    id: "framer-studio",
    label: "Framer Studio",
    swatch: "from-[#0099FF] to-[#8B5CF6]",
  },
  {
    id: "forge-ember",
    label: "Forge Ember",
    swatch: "from-[#FF5A2C] to-[#F59E0B]",
  },
  {
    id: "cyber-obsidian",
    label: "Cyber Obsidian",
    swatch: "from-[#8B5CF6] to-[#06B6D4]",
  },
  {
    id: "emerald-nexus",
    label: "Emerald Nexus",
    swatch: "from-[#10B981] to-[#06B6D4]",
  },
  {
    id: "solar-crimson",
    label: "Solar Crimson",
    swatch: "from-[#F43F5E] to-[#F59E0B]",
  },
] as const;

interface ThemeContextValue {
  readonly theme: ThemePreset;
  readonly setTheme: (preset: ThemePreset) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = "webforge-theme-preset";

export function ThemeProvider({
  children,
}: {
  readonly children: React.ReactNode;
}): React.JSX.Element {
  const [theme, setThemeState] = useState<ThemePreset>("lilac-meadow");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) as ThemePreset | null;
    if (
      saved === "lilac-meadow" ||
      saved === "framer-studio" ||
      saved === "forge-ember" ||
      saved === "cyber-obsidian" ||
      saved === "emerald-nexus" ||
      saved === "solar-crimson"
    ) {
      setThemeState(saved);
      document.documentElement.setAttribute("data-theme", saved);
    } else {
      document.documentElement.setAttribute("data-theme", "lilac-meadow");
    }
  }, []);

  const setTheme = useCallback((preset: ThemePreset) => {
    setThemeState(preset);
    document.documentElement.setAttribute("data-theme", preset);
    window.localStorage.setItem(STORAGE_KEY, preset);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemePreset(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useThemePreset must be used within ThemeProvider.");
  }
  return ctx;
}
