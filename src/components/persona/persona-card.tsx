"use client";

import { forwardRef } from "react";
import { motion } from "framer-motion";
import type { Profile } from "@/types/database";
import { VIBE_STATS } from "@/lib/constants/persona";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface PersonaCardProps {
  profile: Profile;
  compatibility?: number;
  alignment?: string;
}

export const PersonaCard = forwardRef<HTMLDivElement, PersonaCardProps>(
  function PersonaCard({ profile, compatibility, alignment = "Shonen Protagonist" }, ref) {
    const reduced = useReducedMotion();

    return (
      <motion.div
        ref={ref}
        initial={reduced ? false : { scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-[360px] aspect-[9/16] max-w-full mx-auto overflow-hidden rounded-3xl border-2 border-[var(--theme-primary)]/40 shadow-[0_0_60px_-10px_var(--theme-glow)]"
        style={{ background: "var(--theme-gradient)" }}
      >
        <div className="absolute inset-0 bg-[var(--theme-bg)]/40 backdrop-blur-sm" />
        <div className="relative h-full flex flex-col p-6 text-[var(--theme-text)]">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs tracking-widest uppercase text-[var(--theme-primary)]">
              AniSoul Persona
            </span>
            <span className="text-2xl">✦</span>
          </div>

          <div className="text-center mb-6">
            <div className="mx-auto h-20 w-20 rounded-2xl border-2 border-[var(--theme-primary)] bg-white/10 flex items-center justify-center text-4xl mb-3 overflow-hidden">
              {profile.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                "🎴"
              )}
            </div>
            <h2 className="text-xl font-bold">@{profile.username}</h2>
            <p className="text-sm text-[var(--theme-muted)]">{alignment}</p>
          </div>

          <div className="flex-1 space-y-4 text-sm">
            <div>
              <p className="text-[var(--theme-muted)] text-xs mb-1">Anime Taste</p>
              <p className="font-semibold">{profile.favorite_anime ?? "Unknown Universe"}</p>
            </div>
            <div>
              <p className="text-[var(--theme-muted)] text-xs mb-1">Waifu Rank</p>
              <p className="font-semibold">{profile.favorite_waifu ?? "TBD"}</p>
            </div>

            <div className="space-y-2">
              {VIBE_STATS.slice(0, 4).map((stat) => {
                const val = profile.vibe_stats?.[stat.key] ?? 50;
                return (
                  <div key={stat.key}>
                    <div className="flex justify-between text-xs mb-0.5">
                      <span>{stat.emoji} {stat.label}</span>
                      <span>{val}%</span>
                    </div>
                    <div className="h-1 rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)]"
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2">
              {(profile.aesthetic_labels ?? []).slice(0, 3).map((l) => (
                <span
                  key={l}
                  className="px-2 py-0.5 rounded-full text-[10px] border border-[var(--theme-primary)]/30 bg-[var(--theme-primary)]/10"
                >
                  {l}
                </span>
              ))}
            </div>
          </div>

          {compatibility != null ? (
            <div className="mt-4 pt-4 border-t border-white/10 text-center">
              <p className="text-xs text-[var(--theme-muted)]">Compatibility</p>
              <p className="text-3xl font-bold text-[var(--theme-primary)]">{compatibility}%</p>
            </div>
          ) : (
            <p className="text-center text-[10px] text-[var(--theme-muted)] mt-4">
              anisoul.app — share your anime identity
            </p>
          )}
        </div>

        {!reduced ? (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{ opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
            style={{
              background:
                "linear-gradient(105deg, transparent 40%, var(--theme-primary) 50%, transparent 60%)",
              opacity: 0.15,
            }}
          />
        ) : null}
      </motion.div>
    );
  }
);
