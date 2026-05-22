"use client";

import { createContext, useContext, useMemo } from "react";
import { THEMES, type ThemeId, type ThemeConfig } from "@/lib/constants/themes";
import type { ThemeCustom } from "@/types/database";

interface ThemeContextValue {
  theme: ThemeConfig;
  themeId: ThemeId;
  custom?: ThemeCustom | null;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  themeId?: string;
  custom?: ThemeCustom | null;
  children: React.ReactNode;
}

export function ThemeProvider({
  themeId = "vaporwave",
  custom,
  children,
}: ThemeProviderProps) {
  const theme = THEMES[(themeId as ThemeId) in THEMES ? (themeId as ThemeId) : "vaporwave"];

  const cssVars = useMemo(() => {
    const c = theme.colors;
    const primary = custom?.primary ?? c.primary;
    const secondary = custom?.secondary ?? c.secondary;
    const blur = custom?.blur ?? theme.blurIntensity;

    return {
      "--theme-primary": primary,
      "--theme-secondary": secondary,
      "--theme-accent": c.accent,
      "--theme-bg": c.background,
      "--theme-surface": c.surface,
      "--theme-text": c.text,
      "--theme-muted": c.muted,
      "--theme-glow": c.glow,
      "--theme-gradient": theme.gradient,
      "--theme-blur": `${blur}px`,
      "--theme-font": custom?.font ?? theme.fontFamily,
    } as React.CSSProperties;
  }, [theme, custom]);

  return (
    <ThemeContext.Provider value={{ theme, themeId: theme.id, custom }}>
      <div style={cssVars} className="theme-root min-h-full">
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
