import type { SupabaseClient } from "@supabase/supabase-js";
import type { Comment, Profile } from "@/types/database";
import { calculateCompatibility } from "@/lib/constants/persona";

type Client = SupabaseClient;

export async function toggleFollow(
  supabase: Client,
  followerId: string,
  followingProfileId: string
): Promise<{ following: boolean }> {
  const { data: existing } = await supabase
    .from("followers")
    .select("id")
    .eq("follower_id", followerId)
    .eq("following_id", followingProfileId)
    .maybeSingle();

  if (existing) {
    await supabase.from("followers").delete().eq("id", existing.id);
    return { following: false };
  }

  await supabase.from("followers").insert({
    follower_id: followerId,
    following_id: followingProfileId,
  });
  return { following: true };
}

export async function toggleLike(
  supabase: Client,
  userId: string,
  profileId: string
): Promise<{ liked: boolean }> {
  const { data: existing } = await supabase
    .from("likes")
    .select("id")
    .eq("user_id", userId)
    .eq("profile_id", profileId)
    .maybeSingle();

  if (existing) {
    await supabase.from("likes").delete().eq("id", existing.id);
    return { liked: false };
  }

  await supabase.from("likes").insert({ user_id: userId, profile_id: profileId });
  return { liked: true };
}

export async function getComments(
  supabase: Client,
  profileId: string
): Promise<Comment[]> {
  const { data } = await supabase
    .from("comments")
    .select("*")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false })
    .limit(50);

  return (data as Comment[]) ?? [];
}

export async function addComment(
  supabase: Client,
  profileId: string,
  authorId: string,
  content: string
): Promise<Comment | null> {
  const { data, error } = await supabase
    .from("comments")
    .insert({ profile_id: profileId, author_id: authorId, content })
    .select()
    .single();

  if (error) return null;
  return data as Comment;
}

export function getCompatibilityScore(profileA: Profile, profileB: Profile): number {
  return calculateCompatibility(profileA, profileB);
}

export async function isFollowing(
  supabase: Client,
  followerId: string,
  followingProfileId: string
): Promise<boolean> {
  const { data } = await supabase
    .from("followers")
    .select("id")
    .eq("follower_id", followerId)
    .eq("following_id", followingProfileId)
    .maybeSingle();

  return !!data;
}

export async function hasLiked(
  supabase: Client,
  userId: string,
  profileId: string
): Promise<boolean> {
  const { data } = await supabase
    .from("likes")
    .select("id")
    .eq("user_id", userId)
    .eq("profile_id", profileId)
    .maybeSingle();

  return !!data;
}
