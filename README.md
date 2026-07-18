# AniSoul

**Anime identity capsule for the modern internet.**

Production-oriented social identity app: expressive anime profile pages, shareable Persona Cards (9:16), themes, and compatibility-style discovery.

> Built for identity expression and shareability — not a link-in-bio clone.

## Tech stack

| Layer | Choice |
|-------|--------|
| App | Next.js 16 (App Router, Server Components, Server Actions) |
| Language | TypeScript |
| UI | Tailwind CSS v4 · Framer Motion · Lucide |
| Backend | Supabase (Auth, PostgreSQL, Storage) |
| Deploy | Vercel-ready |

## Features

| Area | Details |
|------|---------|
| **Profiles** | Username, avatar, banner, bio, waifu, socials, music, decorations |
| **Persona Cards** | Exportable 9:16 PNG with vibe stats & labels |
| **Themes** | Cyberpunk, Gothic, Kawaii, Lofi, Vaporwave + custom colors |
| **Social** | Follow, like, comments, trending, explore, compatibility % |
| **Stats** | Playful “viral” meters (touch grass, MC energy, weeb intensity, …) |

## Quick start

### 1. Install

```bash
git clone https://github.com/duckzangryy/Anisoul.git
cd Anisoul
npm install
cp .env.example .env.local   # if present; otherwise create .env.local
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Put **Project URL** + **anon key** in `.env.local`
3. Run SQL migration(s) from `supabase/migrations/` in the SQL Editor
4. Auth → Providers → enable **Email**
5. Redirect URL: `http://localhost:3000/auth/callback`

#### Storage buckets

| Bucket | Public | Notes |
|--------|--------|--------|
| `avatars` | Yes | Uploads under `{user_id}/*` |
| `banners` | Yes | Same policy pattern |

### 3. Environment

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...              # server-only, optional
NEXT_PUBLIC_APP_URL=http://localhost:3000     # must match Supabase Site URL
```

Supabase → Authentication → URL Configuration:

- Site URL = `NEXT_PUBLIC_APP_URL`
- Redirect URLs include `/auth/callback` (local + production)

Full auth notes: [docs/AUTH.md](./docs/AUTH.md)

### 4. Dev server

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000)

```bash
npm run build
npm start
```

## Deploy (Vercel)

1. Import the GitHub repo
2. Set env vars from `.env.example` / production secrets
3. Set `NEXT_PUBLIC_APP_URL` to the production domain
4. Add the same URL to Supabase Auth redirect allowlist

## Project map

```
src/
├── app/                 # routes: auth, dashboard, explore, trending, [username]
├── components/          # profile, persona, theme, landing, media, ui
└── lib/                 # supabase, auth, validations, services
supabase/
├── migrations/
└── ARCHITECTURE.md
docs/
├── AUTH.md
└── DEPLOYMENT.md
```

Architecture diagrams: [supabase/ARCHITECTURE.md](./supabase/ARCHITECTURE.md)

## Scripts

| Command | Action |
|---------|--------|
| `npm run dev` | Local development |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npm run lint` | ESLint |

## Author

[duckzangryy](https://github.com/duckzangryy)

## License

Private / unlicensed unless stated otherwise — ask before commercial reuse.
