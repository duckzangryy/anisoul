import type { SupabaseClient, User } from "@supabase/supabase-js";
import { generatePersonalityLabels, generateVibeStats } from "@/lib/constants/persona";
import { usernameSchema } from "@/lib/validations/profile";
import type { Profile } from "@/types/database";
import type { AuthUserMetadata } from "@/lib/auth/types";

type Client = SupabaseClient;

export function getUsernameFromUser(user: User): string | null {
  const meta = user.user_metadata as AuthUserMetadata;
  const raw = meta?.username;
  if (!raw || typeof raw !== "string") return null;
  const parsed = usernameSchema.safeParse(raw.toLowerCase());
  return parsed.success ? parsed.data : null;
}

export async function getProfileByUserId(
  supabase: Client,
  userId: string
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) return null;
  return data as Profile;
}

/** Idempotent profile creation after email verification or onboarding */
export async function ensureUserProfile(
  supabase: Client,
  user: User,
  usernameOverride?: string
): Promise<{ profile: Profile | null; error: string | null }> {
  const existing = await getProfileByUserId(supabase, user.id);
  if (existing) return { profile: existing, error: null };

  const username =
    usernameOverride?.toLowerCase() ?? getUsernameFromUser(user);
  if (!username) {
    return { profile: null, error: "missing_username" };
  }

  const parsed = usernameSchema.safeParse(username);
  if (!parsed.success) {
    return { profile: null, error: parsed.error.issues[0]?.message ?? "invalid_username" };
  }

  const vibeStats = generateVibeStats(username);
  const labels = generatePersonalityLabels(username);

  const { data, error } = await supabase
    .from("profiles")
    .insert({
      user_id: user.id,
      username: parsed.data,
      display_name: (user.user_metadata as AuthUserMetadata)?.display_name ?? parsed.data,
      theme_id: "vaporwave",
      social_links: {},
      decorations: ["✨", "🌸"],
      vibe_stats: vibeStats,
      aesthetic_labels: labels,
      touch_grass_score: vibeStats.touch_grass,
      depression_level: vibeStats.depression_level,
      main_character_energy: vibeStats.main_character_energy,
      is_public: true,
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      const retry = await getProfileByUserId(supabase, user.id);
      return { profile: retry, error: null };
    }
    return { profile: null, error: error.message };
  }

  return { profile: data as Profile, error: null };
}

export async function markOnboardingComplete(
  supabase: Client,
  userId: string
): Promise<void> {
  await supabase.auth.updateUser({
    data: { onboarding_complete: true },
  });
}
