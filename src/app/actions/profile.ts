"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validations/profile";
import { generatePersonalityLabels, generateVibeStats } from "@/lib/constants/persona";

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const raw = {
    username: formData.get("username") as string,
    display_name: (formData.get("display_name") as string) || null,
    bio: (formData.get("bio") as string) || null,
    favorite_anime: (formData.get("favorite_anime") as string) || null,
    favorite_waifu: (formData.get("favorite_waifu") as string) || null,
    mood: (formData.get("mood") as string) || null,
    music_embed_url: (formData.get("music_embed_url") as string) || null,
    theme_id: formData.get("theme_id") as string,
    social_links: {
      twitter: (formData.get("twitter") as string) || undefined,
      discord: (formData.get("discord") as string) || undefined,
      instagram: (formData.get("instagram") as string) || undefined,
      tiktok: (formData.get("tiktok") as string) || undefined,
      youtube: (formData.get("youtube") as string) || undefined,
      twitch: (formData.get("twitch") as string) || undefined,
      website: (formData.get("website") as string) || undefined,
    },
  };

  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const data = parsed.data;
  const vibeStats = generateVibeStats(data.username);
  const labels = generatePersonalityLabels(data.username);

  const payload = {
    user_id: user.id,
    username: data.username.toLowerCase(),
    display_name: data.display_name,
    bio: data.bio,
    favorite_anime: data.favorite_anime,
    favorite_waifu: data.favorite_waifu,
    mood: data.mood,
    music_embed_url: data.music_embed_url || null,
    theme_id: data.theme_id,
    social_links: data.social_links ?? {},
    aesthetic_labels: labels,
    vibe_stats: vibeStats,
    touch_grass_score: vibeStats.touch_grass,
    depression_level: vibeStats.depression_level,
    main_character_energy: vibeStats.main_character_energy,
    is_public: true,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("profiles")
    .upsert(payload, { onConflict: "user_id" });

  if (error) return { error: error.message };

  revalidatePath(`/${data.username}`);
  revalidatePath("/dashboard");
  return { success: true, username: data.username };
}

/** @deprecated Use signUp + ensureUserProfile via auth callback instead */
export async function createInitialProfile(username: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { ensureUserProfile } = await import("@/lib/services/auth");
  const { error } = await ensureUserProfile(supabase, user, username);
  if (error) return { error };
  return { success: true };
}
