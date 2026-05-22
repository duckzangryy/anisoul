"use client";

import { motion } from "framer-motion";
import { MessageCircle, ExternalLink, Music } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { VIBE_STATS } from "@/lib/constants/persona";
import type { Profile, SocialLinks } from "@/types/database";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const SOCIAL_ICONS: Record<keyof SocialLinks, string> = {
  twitter: "𝕏",
  discord: "Discord",
  instagram: "IG",
  tiktok: "TT",
  youtube: "YT",
  twitch: "TW",
  website: "🔗",
};

interface ProfileViewProps {
  profile: Profile;
  compatibility?: number | null;
}

export function ProfileView({ profile, compatibility }: ProfileViewProps) {
  const reduced = useReducedMotion();

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8">
      {/* Main column */}
      <div className="xl:col-span-8 space-y-6 lg:space-y-8">
        <div className="grid sm:grid-cols-2 gap-4 lg:gap-6">
          <GlassCard className="p-6 lg:p-8" glow>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--theme-muted)] mb-4">
              Anime Identity
            </h3>
            <dl className="space-y-4">
              <div>
                <dt className="text-sm text-[var(--theme-muted)]">Favorite Anime</dt>
                <dd className="text-xl font-semibold text-[var(--theme-text)] mt-1">
                  {profile.favorite_anime ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-[var(--theme-muted)]">Waifu / Husbando</dt>
                <dd className="text-xl font-semibold text-[var(--theme-text)] mt-1">
                  {profile.favorite_waifu ?? "—"}
                </dd>
              </div>
            </dl>
          </GlassCard>

          {compatibility != null ? (
            <GlassCard className="p-6 lg:p-8 flex flex-col justify-center" glow>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--theme-muted)] mb-2">
                Soul Compatibility
              </h3>
              <p className="text-5xl lg:text-6xl font-bold gradient-text">{compatibility}%</p>
              <p className="text-sm text-[var(--theme-muted)] mt-2">anime alignment score</p>
            </GlassCard>
          ) : (
            <GlassCard className="p-6 lg:p-8">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--theme-muted)] mb-4">
                Stats
              </h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-[var(--theme-primary)]">{profile.view_count}</p>
                  <p className="text-xs text-[var(--theme-muted)]">Views</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-[var(--theme-primary)]">{profile.like_count}</p>
                  <p className="text-xs text-[var(--theme-muted)]">Likes</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-[var(--theme-primary)]">
                    {profile.follower_count}
                  </p>
                  <p className="text-xs text-[var(--theme-muted)]">Followers</p>
                </div>
              </div>
            </GlassCard>
          )}
        </div>

        <GlassCard className="p-6 lg:p-8">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--theme-muted)] mb-6">
            Vibe Statistics
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
            {VIBE_STATS.map((stat) => {
              const value =
                profile.vibe_stats?.[stat.key] ??
                (stat.key === "touch_grass"
                  ? profile.touch_grass_score
                  : stat.key === "depression_level"
                    ? profile.depression_level
                    : stat.key === "main_character_energy"
                      ? profile.main_character_energy
                      : 50);
              return (
                <div key={stat.key} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--theme-text)]">
                      {stat.emoji} {stat.label}
                    </span>
                    <span className="font-semibold text-[var(--theme-primary)]">{value}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)]"
                      initial={{ width: 0 }}
                      animate={{ width: `${value}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* Sidebar */}
      <aside className="xl:col-span-4 space-y-6">
        {(profile.music_embed_url || profile.music_file_url) && (
          <GlassCard className="p-5 lg:p-6">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--theme-muted)] mb-3">
              <Music className="h-4 w-4" /> Profile Music
            </h3>
            {profile.music_file_url ? (
              <audio
                controls
                src={profile.music_file_url}
                className="w-full rounded-lg"
                preload="none"
              />
            ) : null}
            {profile.music_embed_url ? (
              <a
                href={profile.music_embed_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--theme-primary)] hover:underline text-sm flex items-center gap-1 mt-2"
              >
                External track <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
          </GlassCard>
        )}

        {profile.social_links && Object.keys(profile.social_links).length > 0 ? (
          <GlassCard className="p-5 lg:p-6">
            <h3 className="text-sm font-semibold text-[var(--theme-muted)] mb-3">Links</h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(profile.social_links).map(([key, url]) =>
                url ? (
                  <a
                    key={key}
                    href={key === "discord" ? "#" : url.startsWith("http") ? url : `https://${url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm font-medium hover:border-[var(--theme-primary)]/50 hover:shadow-[0_0_20px_-8px_var(--theme-glow)] transition"
                  >
                    {SOCIAL_ICONS[key as keyof SocialLinks] ?? key}
                  </a>
                ) : null
              )}
            </div>
          </GlassCard>
        ) : null}

        <GlassCard className="p-5 lg:p-6">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--theme-muted)] mb-3">
            <MessageCircle className="h-4 w-4" /> Comments
          </h3>
          <p className="text-sm text-[var(--theme-muted)]">
            Sign in to leave a comment on this soul.
          </p>
        </GlassCard>

        {!reduced && profile.aesthetic_labels?.length ? (
          <div className="flex flex-wrap gap-2">
            {profile.aesthetic_labels.map((label) => (
              <Badge key={label} variant="neon" className="text-sm px-3 py-1">
                {label}
              </Badge>
            ))}
          </div>
        ) : null}
      </aside>
    </div>
  );
}
