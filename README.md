# AniSoul ✦

**An anime identity capsule for the modern internet generation.**

AniSoul is a production-ready social identity platform where users build expressive anime-themed profile pages, share Persona Cards on Instagram/Facebook stories, and discover souls through compatibility matching.

> Not a Guns.lol clone — built around identity expression, emotional design, and shareability.

## Tech Stack

- **Next.js 16** (App Router, Server Components, Server Actions)
- **TypeScript** · **Tailwind CSS v4** · **Framer Motion**
- **Supabase** (Auth, PostgreSQL, Storage, Realtime-ready)
- **Vercel** deployment ready

## Features

| Feature | Description |
|---------|-------------|
| **Profiles** | Username, avatar, banner, bio, waifu, social links, music, decorations |
| **Persona Cards** | 9:16 exportable PNG with vibe stats, labels, compatibility |
| **5 Themes** | Cyberpunk, Gothic, Kawaii, Lofi, Vaporwave + custom colors |
| **Social** | Follow, like, comments, trending, explore, compatibility % |
| **Viral Stats** | Touch grass score, depression level, MC energy, weeb intensity |

## Quick Start

### 1. Clone & install

```bash
cd anisoul
npm install
cp .env.example .env.local
```

### 2. Supabase setup

1. Create a project at [supabase.com](https://supabase.com)
2. Copy **Project URL** and **anon key** to `.env.local`
3. Run the migration in **SQL Editor**:

```bash
# Paste contents of:
supabase/migrations/001_initial_schema.sql
```

4. Enable **Email** auth in Authentication → Providers
5. Add redirect URL: `http://localhost:3000/auth/callback`

#### Storage buckets (Dashboard → Storage)

| Bucket | Public | Policy |
|--------|--------|--------|
| `avatars` | Yes | Authenticated users upload to `{user_id}/*` |
| `banners` | Yes | Same as avatars |

### 3. Environment variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...        # Optional, server-only
NEXT_PUBLIC_APP_URL=http://localhost:3000  # Must match Supabase Site URL
```

### 3b. Auth redirect URLs (required)

In Supabase → Authentication → URL Configuration, add:

- Site URL: same as `NEXT_PUBLIC_APP_URL`
- Redirect URLs: `http://localhost:3000/auth/callback` (and production URL)

See **[docs/AUTH.md](./docs/AUTH.md)** for the full auth flow and troubleshooting.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

1. Push to GitHub
2. Import project in [vercel.com](https://vercel.com)
3. Add environment variables from `.env.example`
4. Set `NEXT_PUBLIC_APP_URL` to your production domain
5. Add production URL to Supabase Auth redirect URLs

```bash
npm run build   # Verify locally first
```

## Project Structure

See [supabase/ARCHITECTURE.md](./supabase/ARCHITECTURE.md) for diagrams and scaling notes.

```
src/
├── app/           # Routes, actions, API
├── components/    # UI, profile, persona, effects
├── lib/           # Supabase, services, validations
├── hooks/         # useReducedMotion
└── types/         # Database types
```

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/profiles/[username]` | Public profile JSON |
| GET | `/api/compatibility?target=` | Compatibility score (auth) |

## Server Actions

- `updateProfile` / `createInitialProfile` — profile CRUD
- `followProfile` / `likeProfile` / `postComment` — social

## Database Schema

Tables: `profiles`, `followers`, `likes`, `comments`, `themes`, `anime_cards`, `notifications`

- Full SQL: `supabase/migrations/001_initial_schema.sql`
- RLS policies included
- Triggers for like/follow counts & notifications

## Rate Limiting (Production)

Recommended additions:

1. Vercel Edge Middleware IP limits on `/api/*`
2. Supabase RLS (already enforced)
3. Upstash Redis for comment spam prevention

## Accessibility

- `prefers-reduced-motion` disables particles & heavy animations
- Semantic HTML, focus rings on interactive elements
- Dark theme by default

## License

MIT — build something beautiful for the anime internet.
