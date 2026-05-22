"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Heart,
  UserPlus,
  Sparkles,
  ExternalLink,
  Edit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { Profile } from "@/types/database";
import { cn } from "@/lib/utils/cn";

interface ProfileHeroProps {
  profile: Profile;
  isOwner?: boolean;
  isFollowing?: boolean;
  hasLiked?: boolean;
  onFollow?: () => void;
  onLike?: () => void;
}

export function ProfileHero({
  profile,
  isOwner,
  isFollowing,
  hasLiked,
  onFollow,
  onLike,
}: ProfileHeroProps) {
  const reduced = useReducedMotion();
  const isVideoBanner =
    profile.banner_media_type === "video" ||
    (profile.banner_url?.match(/\.(mp4|webm)(\?|$)/i) ?? false);

  return (
    <section className="relative w-full">
      {/* Full-width cinematic banner */}
      <div className="relative h-[min(42vh,420px)] sm:h-[min(48vh,480px)] lg:h-[min(52vh,560px)] w-full overflow-hidden">
        {profile.banner_url ? (
          isVideoBanner ? (
            <video
              src={profile.banner_url}
              className="absolute inset-0 h-full w-full object-cover"
              autoPlay={!reduced}
              muted
              loop
              playsInline
            />
          ) : (
            <Image
              src={profile.banner_url}
              alt=""
              fill
              className="object-cover"
              priority
              sizes="100vw"
              unoptimized={profile.banner_media_type === "gif"}
            />
          )
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--theme-primary)]/20 via-[var(--theme-bg)] to-[var(--theme-secondary)]/20" />
        )}

        {/* Layered overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--theme-bg)] via-[var(--theme-bg)]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--theme-bg)]/30 via-transparent to-[var(--theme-bg)]/30" />
        {!reduced ? (
          <div className="absolute inset-0 opacity-30 bg-[radial-gradient(ellipse_at_50%_0%,var(--theme-glow),transparent_60%)]" />
        ) : null}

        {/* Floating decorations */}
        {profile.decorations?.map((d, i) => (
          <motion.span
            key={i}
            className="absolute text-3xl sm:text-4xl drop-shadow-lg"
            style={{ top: `${15 + i * 12}%`, right: `${8 + i * 6}%` }}
            animate={reduced ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut" }}
          >
            {d}
          </motion.span>
        ))}
      </div>

      {/* Identity block — overlaps banner */}
      <div className="relative z-10 -mt-24 sm:-mt-28 lg:-mt-32 px-4 sm:px-6 lg:px-8 pb-8">
        <div className="flex flex-col lg:flex-row lg:items-end gap-6 lg:gap-10">
          {/* Avatar with neon border */}
          <motion.div
            initial={reduced ? false : { scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={cn(
              "relative shrink-0 mx-auto lg:mx-0",
              "h-32 w-32 sm:h-40 sm:w-40 lg:h-44 lg:w-44",
              "rounded-2xl sm:rounded-3xl overflow-hidden",
              "ring-4 ring-[var(--theme-bg)]",
              "shadow-[0_0_60px_-8px_var(--theme-glow)]",
              profile.border_accent === "neon" &&
                "before:absolute before:inset-0 before:rounded-[inherit] before:p-[2px] before:bg-gradient-to-br before:from-[var(--theme-primary)] before:to-[var(--theme-secondary)] before:-z-10"
            )}
          >
            {profile.avatar_url ? (
              <Image
                src={profile.avatar_url}
                alt=""
                fill
                className="object-cover"
                sizes="(max-width:768px) 128px, 176px"
                priority
                unoptimized={profile.avatar_media_type === "gif"}
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-5xl bg-white/10">
                ✦
              </span>
            )}
          </motion.div>

          <div className="flex-1 text-center lg:text-left min-w-0">
            {profile.mood ? (
              <p className="text-sm text-[var(--theme-primary)] mb-1 font-medium">
                {profile.mood}
              </p>
            ) : null}
            <h1 className="text-display-md sm:text-display-lg font-bold text-[var(--theme-text)] tracking-tight">
              {profile.display_name ?? profile.username}
            </h1>
            <p className="text-lg text-[var(--theme-muted)] mt-1">@{profile.username}</p>
            {profile.bio ? (
              <p className="mt-4 text-base sm:text-lg text-[var(--theme-text)]/90 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                {profile.bio}
              </p>
            ) : null}
            {profile.aesthetic_labels?.length ? (
              <div className="flex flex-wrap justify-center lg:justify-start gap-2 mt-4">
                {profile.aesthetic_labels.slice(0, 4).map((label) => (
                  <Badge key={label} variant="neon">
                    {label}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap justify-center lg:justify-end gap-2 shrink-0">
            {!isOwner && onFollow ? (
              <Button variant={isFollowing ? "secondary" : "primary"} onClick={onFollow}>
                <UserPlus className="h-4 w-4" />
                {isFollowing ? "Following" : "Follow"}
              </Button>
            ) : null}
            {!isOwner && onLike ? (
              <Button variant="glass" onClick={onLike}>
                <Heart
                  className={cn(
                    "h-4 w-4",
                    hasLiked && "fill-[var(--theme-primary)] text-[var(--theme-primary)]"
                  )}
                />
                {profile.like_count}
              </Button>
            ) : null}
            {isOwner ? (
              <Link href="/dashboard/edit">
                <Button variant="glass">
                  <Edit className="h-4 w-4" /> Edit
                </Button>
              </Link>
            ) : null}
            <Link href={`/dashboard/card?username=${profile.username}`}>
              <Button variant="secondary">
                <Sparkles className="h-4 w-4" /> Card
              </Button>
            </Link>
            <Link href={`/${profile.username}`} target="_blank">
              <Button variant="ghost" size="sm">
                <ExternalLink className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
