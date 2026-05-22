import { createClient } from "@/lib/supabase/server";
import { getExploreProfiles, enrichProfileWithVibes } from "@/lib/services/profiles";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AnimatedGradient } from "@/components/effects/animated-gradient";
import { ProfilePreviewCard } from "@/components/profile/profile-preview-card";
import type { Profile } from "@/types/database";

export const metadata = {
  title: "Explore",
  description: "Discover anime identities across AniSoul",
};

export default async function ExplorePage() {
  const supabase = await createClient();
  let profiles: Profile[] = [];

  try {
    profiles = (await getExploreProfiles(supabase, 24)).map((p) => enrichProfileWithVibes(p));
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
        <h1 className="text-3xl font-bold mb-2">Explore Souls</h1>
        <p className="text-[var(--theme-muted)] mb-8">
          Discover anime identities from across the internet-core
        </p>
        {profiles.length === 0 ? (
          <p className="text-center py-20 text-[var(--theme-muted)]">
            No profiles yet — be the first to{" "}
            <a href="/auth/signup" className="text-[var(--theme-primary)]">
              create your soul
            </a>
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {profiles.map((p, i) => (
              <ProfilePreviewCard key={p.id} profile={p} index={i} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
