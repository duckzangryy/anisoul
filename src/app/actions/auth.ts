"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ensureUserProfile, markOnboardingComplete } from "@/lib/services/auth";
import { profileSchema, usernameSchema } from "@/lib/validations/profile";
import { generatePersonalityLabels, generateVibeStats } from "@/lib/constants/persona";
import { getAuthCallbackUrl } from "@/lib/auth/constants";
import { mapAuthError } from "@/lib/auth/errors";
import type { AuthActionResult } from "@/lib/auth/types";
import { z } from "zod";

const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  username: usernameSchema,
});

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function signUp(formData: FormData): Promise<AuthActionResult> {
  const parsed = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    username: formData.get("username"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { email, password, username } = parsed.data;
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: getAuthCallbackUrl("/onboarding"),
      data: {
        username: username.toLowerCase(),
        display_name: username,
        onboarding_complete: false,
      },
    },
  });

  if (error) {
    return { success: false, error: mapAuthError(error.message) };
  }

  if (data.session && data.user) {
    await ensureUserProfile(supabase, data.user, username.toLowerCase());
    revalidatePath("/dashboard");
    return { success: true, redirectTo: "/onboarding" };
  }

  return { success: true, redirectTo: "/auth/check-email" };
}

export async function signIn(
  formData: FormData,
  next?: string | null
): Promise<AuthActionResult> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { success: false, error: mapAuthError(error.message) };
  }

  if (!data.user) {
    return { success: false, error: "Login failed" };
  }

  const { profile } = await ensureUserProfile(supabase, data.user);
  revalidatePath("/dashboard");

  const redirectTo = profile
    ? next && next.startsWith("/") && !next.startsWith("//")
      ? next
      : "/dashboard"
    : "/onboarding";

  return { success: true, redirectTo };
}

export async function signInWithMagicLink(email: string): Promise<AuthActionResult> {
  const parsed = z.string().email().safeParse(email);
  if (!parsed.success) {
    return { success: false, error: "Invalid email" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data,
    options: {
      emailRedirectTo: getAuthCallbackUrl("/dashboard"),
    },
  });

  if (error) return { success: false, error: mapAuthError(error.message) };
  return { success: true, redirectTo: "/auth/check-email" };
}

/** Resend signup confirmation — subject to same Supabase email rate limits */
export async function resendConfirmationEmail(email: string): Promise<AuthActionResult> {
  const parsed = z.string().email().safeParse(email);
  if (!parsed.success) {
    return { success: false, error: "Enter a valid email address" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data,
    options: {
      emailRedirectTo: getAuthCallbackUrl("/onboarding"),
    },
  });

  if (error) return { success: false, error: mapAuthError(error.message) };
  return { success: true };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function completeOnboarding(formData: FormData): Promise<AuthActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const usernameInput = formData.get("username") as string;
  const { profile: existing } = await ensureUserProfile(
    supabase,
    user,
    usernameInput?.toLowerCase()
  );

  const raw = {
    username: usernameInput || existing?.username,
    display_name: (formData.get("display_name") as string) || null,
    bio: (formData.get("bio") as string) || null,
    favorite_anime: (formData.get("favorite_anime") as string) || null,
    favorite_waifu: (formData.get("favorite_waifu") as string) || null,
    mood: (formData.get("mood") as string) || null,
    theme_id: (formData.get("theme_id") as string) || "vaporwave",
    music_embed_url: null,
    social_links: {},
  };

  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const data = parsed.data;
  const vibeStats = generateVibeStats(data.username);
  const labels = generatePersonalityLabels(data.username);

  const { error } = await supabase.from("profiles").upsert(
    {
      user_id: user.id,
      username: data.username.toLowerCase(),
      display_name: data.display_name ?? data.username,
      bio: data.bio,
      favorite_anime: data.favorite_anime,
      favorite_waifu: data.favorite_waifu,
      mood: data.mood,
      theme_id: data.theme_id,
      social_links: {},
      vibe_stats: vibeStats,
      aesthetic_labels: labels,
      touch_grass_score: vibeStats.touch_grass,
      depression_level: vibeStats.depression_level,
      main_character_energy: vibeStats.main_character_energy,
      decorations: ["✨", "🌸"],
      is_public: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (error) return { success: false, error: error.message };

  await markOnboardingComplete(supabase, user.id);
  revalidatePath("/dashboard");
  revalidatePath(`/${data.username}`);

  return { success: true, redirectTo: "/dashboard" };
}
