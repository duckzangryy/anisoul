import { createClient } from "@/lib/supabase/server";
import { getTrendingProfiles, enrichProfileWithVibes } from "@/lib/services/profiles";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AnimatedGradient } from "@/components/effects/animated-gradient";
import { ProfilePreviewCard } from "@/components/profile/profile-preview-card";
import { TrendingUp } from "lucide-react";

export const metadata = {
  title: "Trending",
  description: "Top anime identities on AniSoul right now",
};

export default async function TrendingPage() {
  const supabase = await createClient();
  let profiles: Awaited<ReturnType<typeof getTrendingProfiles>> = [];

  try {
    profiles = (await getTrendingProfiles(supabase, 20)).map((p) => enrichProfileWithVibes(p));
  } catch {
    profiles = [];
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: userProfile } = user
    ? await supabase.from("profiles").select("username").eq("user_id", user.id).maybeSingle()
    : { data: null };

  return (
    <div className="relative min-h-screen flex flex-col">
      <AnimatedGradient />
      <Navbar user={userProfile} />
      <main className="relative flex-1 mx-auto w-full max-w-6xl px-4 pt-24 pb-12">
        <div className="flex items-center gap-3 mb-8">
          <TrendingUp className="h-8 w-8 text-[var(--theme-primary)]" />
          <div>
            <h1 className="text-3xl font-bold">Trending Souls</h1>
            <p className="text-[var(--theme-muted)]">Most loved identities this week</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {profiles.map((p, i) => (
            <ProfilePreviewCard key={p.id} profile={p} index={i} />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
