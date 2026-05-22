import type { User } from "@supabase/supabase-js";

export interface AuthUserMetadata {
  username?: string;
  display_name?: string;
  onboarding_complete?: boolean;
}

export interface SessionUser extends User {
  user_metadata: AuthUserMetadata;
}

export type AuthActionResult =
  | { success: true; redirectTo?: string }
  | { success: false; error: string };
