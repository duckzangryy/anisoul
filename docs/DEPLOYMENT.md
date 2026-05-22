# Deployment Checklist

## Vercel

- [ ] Import repository
- [ ] Set environment variables (all from `.env.example`)
- [ ] `NEXT_PUBLIC_APP_URL` = `https://your-domain.vercel.app`
- [ ] Deploy — verify build passes (`npm run build`)

## Supabase production

- [ ] Run `supabase/migrations/001_initial_schema.sql`
- [ ] Set Site URL + Redirect URLs (see `docs/AUTH.md`)
- [ ] Enable RLS on all tables (included in migration)
- [ ] Create storage buckets `avatars`, `banners`
- [ ] Configure email templates (optional branding)

## Post-deploy smoke test

- [ ] Landing page loads
- [ ] Sign up + email confirm + auto login
- [ ] Onboarding completes → public profile visible
- [ ] Persona card PNG export
- [ ] `/sitemap.xml` and `/robots.txt`

## Security

- [ ] Never expose `SUPABASE_SERVICE_ROLE_KEY` to client
- [ ] Rate limiting: enable Vercel Firewall or Upstash on `/api/*`
- [ ] Review RLS policies in Supabase dashboard

## Performance

- [ ] Lighthouse mobile score > 80
- [ ] Images served via `next/image`
- [ ] `prefers-reduced-motion` respected
