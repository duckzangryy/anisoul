"use client";

import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { Profile } from "@/types/database";

interface ProfileBackgroundProps {
  profile: Profile;
  className?: string;
}

export function ProfileBackground({ profile, className }: ProfileBackgroundProps) {
  const reduced = useReducedMotion();
  const blur = profile.overlay_blur ?? 8;
  const darkness = profile.overlay_darkness ?? 0.45;
  const bgType = profile.background_type ?? "gradient";

  if (!profile.background_url || bgType === "gradient") {
    return (
      <div
        className={cn("fixed inset-0 -z-20", className)}
        style={{ background: "var(--theme-gradient)" }}
        aria-hidden
      />
    );
  }

  const isVideo =
    bgType === "video" || profile.background_url.match(/\.(mp4|webm)(\?|$)/i);

  return (
    <div className={cn("fixed inset-0 -z-20 overflow-hidden", className)} aria-hidden>
      {isVideo ? (
        <video
          src={profile.background_url}
          className="h-full w-full object-cover scale-105"
          autoPlay={!reduced}
          muted
          loop
          playsInline
          preload="metadata"
        />
      ) : (
        <Image
          src={profile.background_url}
          alt=""
          fill
          className="object-cover scale-105"
          priority
          sizes="100vw"
          unoptimized={bgType === "gif"}
        />
      )}
      <div
        className="absolute inset-0 backdrop-blur-[var(--bg-blur)]"
        style={{ "--bg-blur": `${blur}px` } as React.CSSProperties}
      />
      <div
        className="absolute inset-0 bg-[var(--theme-bg)]"
        style={{ opacity: darkness }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--theme-bg)]" />
    </div>
  );
}
