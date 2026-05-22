import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "./env";
import {
  isProtectedPath,
  isAuthPath,
  isAuthCallbackPath,
  LOGIN_PATH,
  ONBOARDING_PATH,
  DEFAULT_POST_AUTH_PATH,
  sanitizeRedirectPath,
} from "@/lib/auth/constants";

export async function updateSession(request: NextRequest) {
  const { url, key, configured } = getSupabaseEnv();
  const pathname = request.nextUrl.pathname;

  if (!configured) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // --- Protected routes: must be logged in ---
  if (isProtectedPath(pathname) && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = LOGIN_PATH;
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // --- Auth pages: redirect logged-in users away ---
  if (user && isAuthPath(pathname) && !isAuthCallbackPath(pathname)) {
    const redirectUrl = request.nextUrl.clone();

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, username, display_name, bio, favorite_anime")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!profile) {
      redirectUrl.pathname = ONBOARDING_PATH;
    } else {
      const onboardingDone =
        user.user_metadata?.onboarding_complete === true ||
        Boolean(profile.bio || profile.favorite_anime || profile.display_name);
      redirectUrl.pathname = onboardingDone
        ? DEFAULT_POST_AUTH_PATH
        : ONBOARDING_PATH;
    }
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  // --- Dashboard without profile → onboarding (not signup!) ---
  if (
    user &&
    (pathname === DEFAULT_POST_AUTH_PATH || pathname.startsWith("/dashboard/"))
  ) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!profile && pathname !== ONBOARDING_PATH) {
      const onboardingUrl = request.nextUrl.clone();
      onboardingUrl.pathname = ONBOARDING_PATH;
      onboardingUrl.search = "";
      return NextResponse.redirect(onboardingUrl);
    }
  }

  // Preserve ?next= for login redirects
  if (!user && pathname === LOGIN_PATH) {
    const next = request.nextUrl.searchParams.get("next");
    if (next) {
      sanitizeRedirectPath(next, DEFAULT_POST_AUTH_PATH);
    }
  }

  return supabaseResponse;
}
