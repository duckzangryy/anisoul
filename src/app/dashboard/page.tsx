import Link from "next/link";
import { requireProfile } from "@/lib/auth/session";
import { enrichProfileWithVibes } from "@/lib/services/profiles";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { AnimatedGradient } from "@/components/effects/animated-gradient";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { Sparkles, Edit, ExternalLink, BarChart3 } from "lucide-react";
import { VIBE_STATS } from "@/lib/constants/persona";

export default async function DashboardPage() {
  const { profile } = await requireProfile();
  const enriched = enrichProfileWithVibes(profile);

  return (
    <ThemeProvider themeId={profile.theme_id} custom={profile.theme_custom}>
      <div className="relative min-h-screen flex flex-col">
        <AnimatedGradient />
        <Navbar user={{ username: profile.username }} />
        <main className="relative flex-1 mx-auto w-full max-w-2xl px-4 pt-24 pb-12 space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Your Soul Dashboard</h1>
            <p className="text-[var(--theme-muted)]">@{profile.username}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/edit">
              <Button>
                <Edit className="h-4 w-4" /> Edit Profile
              </Button>
            </Link>
            <Link href="/dashboard/card">
              <Button variant="secondary">
                <Sparkles className="h-4 w-4" /> Persona Card
              </Button>
            </Link>
            <Link href={`/${profile.username}`} target="_blank">
              <Button variant="glass">
                <ExternalLink className="h-4 w-4" /> View Public Page
              </Button>
            </Link>
          </div>

          <GlassCard>
            <h2 className="flex items-center gap-2 font-semibold mb-4">
              <BarChart3 className="h-5 w-5 text-[var(--theme-primary)]" />
              Stats
            </h2>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-[var(--theme-primary)]">
                  {profile.view_count}
                </p>
                <p className="text-xs text-[var(--theme-muted)]">Views</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[var(--theme-primary)]">
                  {profile.like_count}
                </p>
                <p className="text-xs text-[var(--theme-muted)]">Likes</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[var(--theme-primary)]">
                  {profile.follower_count}
                </p>
                <p className="text-xs text-[var(--theme-muted)]">Followers</p>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="font-semibold mb-4">Your Vibe Stats</h2>
            <div className="space-y-3">
              {VIBE_STATS.map((stat) => {
                const val = enriched.vibe_stats?.[stat.key] ?? 50;
                return (
                  <div key={stat.key} className="flex justify-between text-sm">
                    <span>
                      {stat.emoji} {stat.label}
                    </span>
                    <span className="text-[var(--theme-primary)]">{val}%</span>
                  </div>
                );
              })}
            </div>
          </GlassCard>

          <div className="flex flex-wrap gap-2">
            {enriched.aesthetic_labels?.map((l) => (
              <span
                key={l}
                className="px-3 py-1 rounded-full text-xs border border-[var(--theme-primary)]/30 bg-[var(--theme-primary)]/10"
              >
                {l}
              </span>
            ))}
          </div>
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}
