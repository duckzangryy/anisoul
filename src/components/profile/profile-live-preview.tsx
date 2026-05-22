"use client";

import { motion } from "framer-motion";
import { THEMES, type ThemeId } from "@/lib/constants/themes";
import { VIBE_STATS } from "@/lib/constants/persona";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils/cn";

export interface PreviewState {
  username: string;
  display_name: string;
  bio: string;
  favorite_anime: string;
  favorite_waifu: string;
  theme_id: ThemeId;
  mood?: string;
  avatar_url?: string | null;
  banner_url?: string | null;
}

interface ProfileLivePreviewProps {
  state: PreviewState;
  className?: string;
}

export function ProfileLivePreview({ state, className }: ProfileLivePreviewProps) {
  const reduced = useReducedMotion();
  const theme = THEMES[state.theme_id] ?? THEMES.vaporwave;

  return (
    <motion.div
      layout
      className={cn(
        "sticky top-24 rounded-3xl border border-white/10 overflow-hidden",
        "bg-white/[0.04] backdrop-blur-xl shadow-[0_0_80px_-20px_var(--theme-glow)]",
        className
      )}
      style={
        {
          "--theme-primary": theme.colors.primary,
          "--theme-secondary": theme.colors.secondary,
          "--theme-glow": theme.colors.glow,
          "--theme-gradient": theme.gradient,
          "--theme-bg": theme.colors.background,
          "--theme-text": theme.colors.text,
          "--theme-muted": theme.colors.muted,
        } as React.CSSProperties
      }
    >
      <div className="relative h-36 sm:h-44 overflow-hidden">
        {state.banner_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={state.banner_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full" style={{ background: theme.gradient }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--theme-bg)] to-transparent" />
      </div>

      <div className="relative px-5 pb-5 -mt-12">
        <div className="h-20 w-20 rounded-2xl border-4 border-[var(--theme-bg)] overflow-hidden bg-white/10 shadow-lg mx-auto sm:mx-0">
          {state.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={state.avatar_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-3xl">
              {theme.emoji}
            </span>
          )}
        </div>

        <div className="mt-4 space-y-2 text-center sm:text-left">
          {state.mood ? (
            <p className="text-xs text-[var(--theme-primary)]">{state.mood}</p>
          ) : null}
          <h3 className="text-xl font-bold text-[var(--theme-text)] truncate">
            {state.display_name || state.username || "your_soul"}
          </h3>
          <p className="text-sm text-[var(--theme-muted)]">
            @{state.username || "username"}
          </p>
          {state.bio ? (
            <p className="text-sm text-[var(--theme-text)]/80 line-clamp-2">{state.bio}</p>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg bg-white/5 px-3 py-2 border border-white/10">
            <span className="text-[var(--theme-muted)]">Anime</span>
            <p className="text-[var(--theme-text)] font-medium truncate">
              {state.favorite_anime || "—"}
            </p>
          </div>
          <div className="rounded-lg bg-white/5 px-3 py-2 border border-white/10">
            <span className="text-[var(--theme-muted)]">Waifu</span>
            <p className="text-[var(--theme-text)] font-medium truncate">
              {state.favorite_waifu || "—"}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {VIBE_STATS.slice(0, 3).map((stat, i) => (
            <div key={stat.key} className="space-y-1">
              <div className="flex justify-between text-[10px] text-[var(--theme-muted)]">
                <span>
                  {stat.emoji} {stat.label}
                </span>
                <span>{((state.username.length * 7 + i * 13) % 80) + 15}%</span>
              </div>
              <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                {!reduced ? (
                  <motion.div
                    className="h-full bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)]"
                    initial={{ width: 0 }}
                    animate={{ width: `${((state.username.length * 7 + i * 13) % 80) + 15}%` }}
                  />
                ) : (
                  <div
                    className="h-full bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)]"
                    style={{ width: `${((state.username.length * 7 + i * 13) % 80) + 15}%` }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 text-center text-[10px] text-[var(--theme-muted)]">
          Live preview · {theme.name} {theme.emoji}
        </p>
      </div>
    </motion.div>
  );
}
