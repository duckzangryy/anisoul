"use client";

import { motion } from "framer-motion";
import { THEME_LIST, type ThemeId } from "@/lib/constants/themes";
import { cn } from "@/lib/utils/cn";

interface ThemeSelectorProps {
  value: ThemeId;
  onChange: (id: ThemeId) => void;
}

export function ThemeSelector({ value, onChange }: ThemeSelectorProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {THEME_LIST.map((theme) => (
        <motion.button
          key={theme.id}
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onChange(theme.id)}
          className={cn(
            "rounded-xl border p-4 text-left transition",
            value === theme.id
              ? "border-[var(--theme-primary)] bg-[var(--theme-primary)]/10 shadow-lg shadow-[var(--theme-glow)]/20"
              : "border-white/10 bg-white/5 hover:border-white/20"
          )}
          style={
            value === theme.id
              ? undefined
              : {
                  background: `linear-gradient(135deg, ${theme.colors.background} 0%, ${theme.colors.surface} 100%)`,
                }
          }
        >
          <span className="text-2xl">{theme.emoji}</span>
          <p className="mt-2 font-medium text-sm text-[var(--theme-text)]">{theme.name}</p>
          <p className="text-[10px] text-[var(--theme-muted)] line-clamp-2">{theme.description}</p>
        </motion.button>
      ))}
    </div>
  );
}
