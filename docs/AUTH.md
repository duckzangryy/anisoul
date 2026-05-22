# AniSoul Authentication

## Flow overview

```
Sign up → user_metadata.username stored → Check email page
    ↓
Email link → /auth/callback?code=... (or token_hash + type)
    ↓
exchangeCodeForSession / verifyOtp → cookies set on redirect response
    ↓
ensureUserProfile() from metadata → /onboarding or /dashboard
```

## Critical Supabase dashboard settings

1. **Authentication → URL Configuration**
   - Site URL: `http://localhost:3000` (dev) or production URL
   - Redirect URLs (allow list):
     - `http://localhost:3000/auth/callback`
     - `http://localhost:3000/auth/callback/**`
     - `https://your-domain.com/auth/callback`
     - `https://your-domain.com/auth/callback/**`

2. **Authentication → Providers → Email**
   - Enable email confirmations (recommended for production)
   - Use PKCE flow (default in recent Supabase projects)

3. **Environment**
   - `NEXT_PUBLIC_APP_URL` must match Site URL origin
   - Used in `emailRedirectTo` for sign-up and magic links

## Why the old flow broke

| Issue | Fix |
|-------|-----|
| Callback didn't attach session cookies to redirect | `createClientFromRequest` writes cookies to `NextResponse` |
| Profile created before email verified (no session) | Username in `user_metadata`; profile created in callback |
| Dashboard sent users to `/auth/signup` | Redirect to `/onboarding` when authed but no profile |
| Client-only signUp bypassed server cookies | Server actions `signUp` / `signIn` |

## Protected routes

Middleware refreshes session and enforces:

- `/dashboard/*`, `/onboarding` → login if no session
- `/auth/login`, `/auth/signup` → dashboard/onboarding if session exists
- `/auth/callback` → never intercepted

## Email rate limit exceeded

Supabase enforces **hourly caps** on auth emails (signup confirm, magic link, resend). On the free tier this is strict (~few emails per hour per project).

**If you hit the limit:**

1. **Wait** ~60 minutes before retrying signup, magic link, or resend.
2. **Use an existing confirmation link** from an earlier email if you still have one.
3. **Log in with password** if you already confirmed that account.
4. **Try a different email** (only if starting a new account).

**Local development (recommended):**

1. Supabase Dashboard → **Authentication** → **Providers** → **Email**
2. Turn off **Confirm email** temporarily
3. Sign up again — you get a session immediately (no email sent)

**Production:** Avoid spamming resend during QA; use separate test emails or a dedicated Supabase dev project.

## Testing checklist

- [ ] Sign up → receive email → click link → lands on onboarding/dashboard logged in
- [ ] Refresh page on dashboard → still logged in
- [ ] Log out → cannot access dashboard
- [ ] Login with unconfirmed email → clear error message
- [ ] Magic link works
- [ ] `?next=/dashboard/edit` respected after login
