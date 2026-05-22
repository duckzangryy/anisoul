"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { Navbar } from "@/components/layout/navbar";
import { PageShell } from "@/components/layout/page-shell";
import { ParticleBackground } from "@/components/effects/particle-background";
import type { ThemeId } from "@/lib/constants/themes";

export default function OnboardingPage() {
  const [username, setUsername] = useState("");
  const [themeId, setThemeId] = useState<ThemeId>("vaporwave");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();

    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth/login?next=/onboarding");
        return;
      }

      const metaUsername = user.user_metadata?.username as string | undefined;
      if (metaUsername) setUsername(metaUsername);

      const { data: profile } = await supabase
        .from("profiles")
        .select("username, theme_id, bio")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profile?.username) setUsername(profile.username);
      if (profile?.theme_id) setThemeId(profile.theme_id as ThemeId);

      if (user.user_metadata?.onboarding_complete && profile?.bio) {
        router.replace("/dashboard");
        return;
      }

      setLoading(false);
    }
    init();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--theme-bg)]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--theme-primary)] border-t-transparent" />
      </div>
    );
  }

  return (
    <PageShell variant="immersive" showParticles>
      <ParticleBackground />
      <Navbar />
      <OnboardingWizard initialUsername={username} initialThemeId={themeId} />
    </PageShell>
  );
}
