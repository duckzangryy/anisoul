import { NextResponse, type NextRequest } from "next/server";
import { createClientFromRequest } from "@/lib/supabase/server";
import { ensureUserProfile } from "@/lib/services/auth";
import {
  sanitizeRedirectPath,
  ONBOARDING_PATH,
  DEFAULT_POST_AUTH_PATH,
  LOGIN_PATH,
} from "@/lib/auth/constants";
import type { EmailOtpType } from "@supabase/supabase-js";

/**
 * Handles Supabase auth redirects:
 * - PKCE: ?code=...
 * - Email OTP: ?token_hash=...&type=signup|email|recovery|magiclink
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type") as EmailOtpType | null;
  const nextParam = requestUrl.searchParams.get("next");
  const origin = requestUrl.origin;

  const errorRedirect = (reason: string) => {
    const url = new URL(LOGIN_PATH, origin);
    url.searchParams.set("error", reason);
    return NextResponse.redirect(url);
  };

  if (!code && !(tokenHash && type)) {
    return errorRedirect("missing_auth_params");
  }

  const response = NextResponse.redirect(new URL(DEFAULT_POST_AUTH_PATH, origin));
  const supabase = createClientFromRequest(request, response);

  try {
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        console.error("[auth/callback] exchangeCodeForSession:", error.message);
        return errorRedirect("exchange_failed");
      }
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type,
      });
      if (error) {
        console.error("[auth/callback] verifyOtp:", error.message);
        return errorRedirect("verify_failed");
      }
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return errorRedirect("no_user");
    }

    const { profile, error: profileError } = await ensureUserProfile(supabase, user);

    let destination: string;
    if (profileError === "missing_username" || !profile) {
      destination = ONBOARDING_PATH;
    } else {
      const onboardingDone =
        user.user_metadata?.onboarding_complete === true ||
        Boolean(profile.bio || profile.favorite_anime);
      destination = onboardingDone
        ? sanitizeRedirectPath(nextParam, DEFAULT_POST_AUTH_PATH)
        : ONBOARDING_PATH;
    }

    const redirectResponse = NextResponse.redirect(new URL(destination, origin));

    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value, {
        path: cookie.path,
        domain: cookie.domain,
        maxAge: cookie.maxAge,
        httpOnly: cookie.httpOnly,
        secure: cookie.secure,
        sameSite: cookie.sameSite as "lax" | "strict" | "none" | undefined,
      });
    });

    return redirectResponse;
  } catch (err) {
    console.error("[auth/callback] unexpected:", err);
    return errorRedirect("unexpected");
  }
}
