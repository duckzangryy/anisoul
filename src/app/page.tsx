import { createClient } from "@/lib/supabase/server";
import { getTrendingProfiles } from "@/lib/services/profiles";
import { enrichProfileWithVibes } from "@/lib/services/profiles";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { AnimatedGradient } from "@/components/effects/animated-gradient";
import { ParticleBackground } from "@/components/effects/particle-background";
import { ProfilePreviewCard } from "@/components/profile/profile-preview-card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/types/database";

const DEMO_PROFILES: Profile[] = [
  {
    id: "demo-1",
    user_id: "demo",
    username: "sakura_vibes",
    display_name: "Sakura",
    avatar_url: null,
    banner_url: null,
    background_url: null,
    background_type: "gradient",
    avatar_media_type: "image",
    banner_media_type: "image",
    mood: "🌸 in my soft era",
    music_file_url: null,
    overlay_blur: 8,
    overlay_darkness: 0.45,
    border_accent: "neon",
    bio: "living in the opening credits",
    favorite_anime: "Frieren",
    favorite_waifu: "Fern",
    social_links: {},
    music_embed_url: null,
    theme_id: "kawaii",
    theme_custom: null,
    decorations: ["🌸", "✨"],
    vibe_stats: { touch_grass: 12, depression_level: 78, main_character_energy: 94 },
    aesthetic_labels: ["main character energy", "comfort anime watcher"],
    touch_grass_score: 12,
    depression_level: 78,
    main_character_energy: 94,
    view_count: 4200,
    like_count: 891,
    follower_count: 234,
    is_public: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-2",
    user_id: "demo",
    username: "neon_ronin",
    display_name: "Ronin",
    avatar_url: null,
    banner_url: null,
    background_url: null,
    background_type: "gradient",
    avatar_media_type: "image",
    banner_media_type: "image",
    mood: "⚡ netrunner mode",
    music_file_url: null,
    overlay_blur: 8,
    overlay_darkness: 0.45,
    border_accent: "neon",
    bio: "cyberpunk wanderer · sub supremacist",
    favorite_anime: "Cyberpunk: Edgerunners",
    favorite_waifu: "Lucy",
    social_links: {},
    music_embed_url: null,
    theme_id: "cyberpunk",
    theme_custom: null,
    decorations: ["⚡"],
    vibe_stats: { touch_grass: 5, depression_level: 88, main_character_energy: 99 },
    aesthetic_labels: ["villain arc incoming", "cyberpunk wanderer"],
    touch_grass_score: 5,
    depression_level: 88,
    main_character_energy: 99,
    view_count: 8100,
    like_count: 1203,
    follower_count: 512,
    is_public: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profiles = DEMO_PROFILES;
  try {
    const trending = await getTrendingProfiles(supabase, 4);
    if (trending.length > 0) {
      profiles = trending.map((p) => enrichProfileWithVibes(p));
    }
  } catch {
    // Supabase not configured — use demo data
  }

  let userProfile = null;
  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("username")
      .eq("user_id", user.id)
      .maybeSingle();
    userProfile = data;
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      <AnimatedGradient />
      <ParticleBackground color="rgba(255, 113, 206, 0.5)" />
      <div className="grid-overlay absolute inset-0 pointer-events-none opacity-50" />

      <Navbar user={userProfile} />
      <main className="relative flex-1">
        <Hero />
        <Features />

        <section className="py-16 px-4">
          <div className="mx-auto max-w-6xl">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-[var(--theme-text)]">Trending Souls</h2>
              <Link href="/trending">
                <Button variant="ghost" size="sm">
                  View all →
                </Button>
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {profiles.map((p, i) => (
                <ProfilePreviewCard key={p.id} profile={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
