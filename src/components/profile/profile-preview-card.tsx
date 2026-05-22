"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, Eye } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { THEMES, type ThemeId } from "@/lib/constants/themes";
import type { Profile } from "@/types/database";
import { cn } from "@/lib/utils/cn";

interface ProfilePreviewCardProps {
  profile: Profile;
  index?: number;
}

export function ProfilePreviewCard({ profile, index = 0 }: ProfilePreviewCardProps) {
  const theme = THEMES[(profile.theme_id as ThemeId) in THEMES ? (profile.theme_id as ThemeId) : "vaporwave"];

  return (
    <Link href={`/${profile.username}`}>
      <GlassCard
        className="overflow-hidden cursor-pointer group"
        glow
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
        >
          <div
            className="relative h-20 -mx-5 -mt-5 mb-3 overflow-hidden"
            style={{ background: theme.gradient }}
          >
            {profile.banner_url ? (
              <Image
                src={profile.banner_url}
                alt=""
                fill
                className="object-cover opacity-80"
                sizes="(max-width: 768px) 100vw, 300px"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-r from-[var(--theme-primary)]/30 to-[var(--theme-secondary)]/30 animate-pulse" />
            )}
          </div>

          <div className="flex gap-3">
            <div className="relative h-14 w-14 shrink-0 rounded-full border-2 border-[var(--theme-primary)]/50 overflow-hidden bg-white/10">
              {profile.avatar_url ? (
                <Image src={profile.avatar_url} alt="" fill className="object-cover" sizes="56px" />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-2xl">
                  {theme.emoji}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-[var(--theme-text)] truncate group-hover:text-[var(--theme-primary)] transition">
                @{profile.username}
              </h3>
              <p className="text-xs text-[var(--theme-muted)] truncate">
                {profile.favorite_anime ?? "anime soul loading..."}
              </p>
              <div className="flex gap-3 mt-2 text-xs text-[var(--theme-muted)]">
                <span className="flex items-center gap-1">
                  <Heart className="h-3 w-3" /> {profile.like_count}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-3 w-3" /> {profile.view_count}
                </span>
              </div>
            </div>
          </div>

          {profile.aesthetic_labels?.[0] ? (
            <Badge variant="neon" className={cn("mt-3")}>
              {profile.aesthetic_labels[0]}
            </Badge>
          ) : null}
        </motion.div>
      </GlassCard>
    </Link>
  );
}
