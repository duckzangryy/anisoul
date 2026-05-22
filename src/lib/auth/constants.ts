/** Routes that require an authenticated Supabase session */
export const PROTECTED_ROUTES = ["/dashboard", "/onboarding"] as const;

/** Auth pages — redirect away when already logged in */
export const AUTH_ROUTES = ["/auth/login", "/auth/signup", "/auth/check-email"] as const;

/** Never apply auth redirects (OAuth/email callback) */
export const AUTH_CALLBACK_ROUTES = ["/auth/callback", "/auth/confirm"] as const;

export const DEFAULT_POST_AUTH_PATH = "/dashboard";
export const ONBOARDING_PATH = "/onboarding";
export const LOGIN_PATH = "/auth/login";
export const SIGNUP_PATH = "/auth/signup";
export const CHECK_EMAIL_PATH = "/auth/check-email";

export function getAuthCallbackUrl(next?: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const path = "/auth/callback";
  if (next) {
    return `${base}${path}?next=${encodeURIComponent(next)}`;
  }
  return `${base}${path}`;
}

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function isAuthPath(pathname: string): boolean {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function isAuthCallbackPath(pathname: string): boolean {
  return AUTH_CALLBACK_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function sanitizeRedirectPath(path: string | null | undefined, fallback: string): string {
  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return fallback;
  }
  if (path.startsWith("/auth/signup") || path.startsWith("/auth/login")) {
    return fallback;
  }
  return path;
}
