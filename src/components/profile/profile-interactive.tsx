"use client";

import { useState, useTransition } from "react";
import { followProfile, likeProfile } from "@/app/actions/social";
import { ProfileHero } from "./profile-hero";
import { ProfileView } from "./profile-view";
import type { Profile } from "@/types/database";

interface ProfileInteractiveProps {
  profile: Profile;
  isOwner: boolean;
  isFollowing: boolean;
  hasLiked: boolean;
  compatibility: number | null;
}

export function ProfileInteractive({
  profile,
  isOwner,
  isFollowing: initialFollowing,
  hasLiked: initialLiked,
  compatibility,
}: ProfileInteractiveProps) {
  const [, startTransition] = useTransition();
  const [following, setFollowing] = useState(initialFollowing);
  const [liked, setLiked] = useState(initialLiked);

  return (
    <>
      <ProfileHero
        profile={profile}
        isOwner={isOwner}
        isFollowing={following}
        hasLiked={liked}
        onFollow={
          !isOwner
            ? () => {
                startTransition(() => {
                  void followProfile(profile.id, profile.username);
                  setFollowing((f) => !f);
                });
              }
            : undefined
        }
        onLike={
          !isOwner
            ? () => {
                startTransition(() => {
                  void likeProfile(profile.id, profile.username);
                  setLiked((l) => !l);
                });
              }
            : undefined
        }
      />
      <ProfileView profile={profile} compatibility={compatibility} />
    </>
  );
}
