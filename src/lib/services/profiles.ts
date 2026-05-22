import type { SupabaseClient } from "@supabase/supabase-js";
import type { Profile } from "@/types/database";
import { generatePersonalityLabels, generateVibeStats } from "@/lib/constants/persona";

type Client = SupabaseClient;

export async function getProfileByUsername(
  supabase: Client,
  username: string
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username.toLowerCase())
    .eq("is_public", true)
    .single();

  if (error || !data) return null;
  return data as Profile;
}

export async function getTrendingProfiles(
  supabase: Client,
  limit = 12
): Promise<Profile[]> {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("is_public", true)
    .order("like_count", { ascending: false })
    .order("view_count", { ascending: false })
    .limit(limit);

  return (data as Profile[]) ?? [];
}

export async function getExploreProfiles(
  supabase: Client,
  limit = 24,
  offset = 0
): Promise<Profile[]> {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("is_public", true)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  return (data as Profile[]) ?? [];
}

export async function getUserProfile(
  supabase: Client,
  userId: string
): Promise<Profile | null> {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .single();

  return data ? (data as Profile) : null;
}

export function enrichProfileWithVibes(profile: Profile, seed?: string): Profile {
  const s = seed ?? profile.username;
  return {
    ...profile,
    aesthetic_labels:
      profile.aesthetic_labels?.length > 0
        ? profile.aesthetic_labels
        : generatePersonalityLabels(s),
    vibe_stats:
      Object.keys(profile.vibe_stats ?? {}).length > 0
        ? profile.vibe_stats
        : generateVibeStats(s),
  };
}

export async function incrementViewCount(
  supabase: Client,
  profileId: string
): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).rpc("increment_view_count", { profile_uuid: profileId });
}
