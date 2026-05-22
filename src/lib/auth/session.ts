import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserProfile } from "@/lib/services/profiles";
import {
  LOGIN_PATH,
  ONBOARDING_PATH,
  DEFAULT_POST_AUTH_PATH,
  sanitizeRedirectPath,
} from "./constants";
import type { Profile } from "@/types/database";
import type { User } from "@supabase/supabase-js";

export interface AuthContext {
  user: User;
  profile: Profile | null;
}

/** Server-side: returns authenticated user or null (never throws) */
export async function getAuthUser(): Promise<User | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

/** Server-side: user + profile */
export async function getAuthContext(): Promise<AuthContext | null> {
  const user = await getAuthUser();
  if (!user) return null;

  const supabase = await createClient();
  const profile = await getUserProfile(supabase, user.id);
  return { user, profile };
}

/** Where to send user after login / email confirmation */
export async function getPostAuthRedirect(
  preferredNext?: string | null
): Promise<string> {
  const ctx = await getAuthContext();
  if (!ctx) {
    return sanitizeRedirectPath(preferredNext, DEFAULT_POST_AUTH_PATH);
  }

  if (!ctx.profile) {
    return ONBOARDING_PATH;
  }

  const username = ctx.profile.username;
  const onboardingDone =
    ctx.user.user_metadata?.onboarding_complete === true ||
    Boolean(ctx.profile.bio || ctx.profile.favorite_anime);

  if (!onboardingDone && !ctx.profile.display_name) {
    return ONBOARDING_PATH;
  }

  return sanitizeRedirectPath(preferredNext, DEFAULT_POST_AUTH_PATH);
}

/** Require auth — redirects to login */
export async function requireAuth(next?: string): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx) {
    const loginUrl = next
      ? `${LOGIN_PATH}?next=${encodeURIComponent(next)}`
      : LOGIN_PATH;
    redirect(loginUrl);
  }
  return ctx;
}

/** Require auth + profile — redirects to onboarding */
export async function requireProfile(): Promise<AuthContext & { profile: Profile }> {
  const ctx = await requireAuth();
  if (!ctx.profile) {
    redirect(ONBOARDING_PATH);
  }
  return ctx as AuthContext & { profile: Profile };
}
