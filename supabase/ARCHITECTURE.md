# AniSoul Architecture

## Overview

AniSoul is an anime identity capsule platform — users create expressive profile pages and export shareable Persona Cards for social media.

```
┌─────────────────────────────────────────────────────────────┐
│                     Next.js App Router                       │
├──────────────┬──────────────┬──────────────┬────────────────┤
│   Server     │   Client     │   Server     │   API Routes   │
│  Components  │  Components  │   Actions    │   (REST)       │
├──────────────┴──────────────┴──────────────┴────────────────┤
│                    Service Layer                             │
│         profiles.ts · social.ts · persona constants          │
├─────────────────────────────────────────────────────────────┤
│              Supabase (Auth · Postgres · Storage · RT)       │
└─────────────────────────────────────────────────────────────┘
```

## Folder Structure

```
src/
├── app/
│   ├── page.tsx                 # Landing
│   ├── [username]/              # Public profile
│   ├── explore/                 # Discovery
│   ├── trending/                # Trending souls
│   ├── dashboard/               # User dashboard
│   │   ├── edit/                # Profile editor
│   │   └── card/                # Persona card export
│   ├── auth/                    # Login, signup, callback
│   ├── actions/                 # Server actions
│   └── api/                     # REST endpoints
├── components/
│   ├── ui/                      # Button, Input, Badge, Skeleton
│   ├── effects/                 # Particles, gradients
│   ├── layout/                  # Navbar, Footer
│   ├── landing/                 # Hero, Features
│   ├── profile/                 # Profile views & cards
│   ├── persona/                 # Persona card + PNG export
│   └── theme/                   # ThemeProvider, selector
├── lib/
│   ├── supabase/                # Client, server, middleware
│   ├── services/                # Data access layer
│   ├── validations/             # Zod schemas
│   └── constants/               # Themes, persona labels
├── hooks/                       # useReducedMotion
└── types/                       # Database types
```

## Data Model Relationships

```
auth.users (1) ────── (1) profiles
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
    followers          likes            comments
    (M:N via            (M:N)            (1:N)
     profiles)

profiles (1) ──── (N) anime_cards
profiles (N) ──── (1) themes (theme_id)

notifications ──► users (recipient)
                ──► users (actor)
                ──► profiles
```

## Component Strategy

| Layer | Use |
|-------|-----|
| Server Components | Pages, data fetching, SEO metadata |
| Client Components | Forms, animations, PNG export, theme picker |
| Server Actions | Profile CRUD, follow, like, comment |
| API Routes | Public profile JSON, compatibility score |

## Theme System

CSS variables injected by `ThemeProvider`:

- `--theme-primary`, `--theme-secondary`, `--theme-accent`
- `--theme-bg`, `--theme-gradient`, `--theme-glow`
- User overrides via `theme_custom` JSON on profile

## Performance

- `next/image` for avatars/banners
- Canvas particles skip when `prefers-reduced-motion`
- Framer Motion animations gated by `useReducedMotion`
- Server Components for initial HTML
- Lazy client hydration on interactive islands

## Rate Limiting Strategy

For production, add at API layer:

1. Vercel Edge middleware rate limits per IP
2. Supabase RLS prevents unauthorized writes
3. Comment length + Zod validation
4. Consider Upstash Redis for `/api/*` throttling

## Realtime (Optional)

Enable Supabase Realtime on `notifications` for live alerts:

```ts
supabase.channel('notifications')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, handler)
  .subscribe()
```
