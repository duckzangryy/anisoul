"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { enrichProfileWithVibes } from "@/lib/services/profiles";
import { Navbar } from "@/components/layout/navbar";
import { PersonaExport } from "@/components/persona/persona-export";
import { AnimatedGradient } from "@/components/effects/animated-gradient";
import { ThemeProvider } from "@/components/theme/theme-provider";
import type { Profile } from "@/types/database";

export default function PersonaCardPage() {
  return (
    <Suspense fallback={<CardLoading />}>
      <PersonaCardContent />
    </Suspense>
  );
}

function CardLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin h-8 w-8 border-2 border-[var(--theme-primary)] border-t-transparent rounded-full" />
    </div>
  );
}

function PersonaCardContent() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [compatibility, setCompatibility] = useState<number | undefined>();
  const searchParams = useSearchParams();
  const targetUsername = searchParams.get("username");
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth/login");
        return;
      }

      let query = supabase.from("profiles").select("*").eq("user_id", user.id);

      if (targetUsername) {
        query = supabase.from("profiles").select("*").eq("username", targetUsername);
      }

      const { data } = await query.single();
      if (data) {
        const enriched = enrichProfileWithVibes(data as Profile);
        setProfile(enriched);

        if (targetUsername && targetUsername !== enriched.username) {
          const res = await fetch(`/api/compatibility?target=${targetUsername}`);
          if (res.ok) {
            const json = await res.json();
            setCompatibility(json.compatibility);
          }
        }
      }
    }
    load();
  }, [router, supabase, targetUsername]);

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-[var(--theme-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  const alignment =
    profile.aesthetic_labels?.[0] ?? "Anime Soul Wanderer";

  return (
    <ThemeProvider themeId={profile.theme_id} custom={profile.theme_custom}>
      <div className="relative min-h-screen">
        <AnimatedGradient />
        <Navbar user={{ username: profile.username }} />
        <main className="mx-auto max-w-lg px-4 pt-24 pb-12">
          <h1 className="text-2xl font-bold text-center mb-2">Anime Persona Card</h1>
          <p className="text-center text-sm text-[var(--theme-muted)] mb-8">
            Export your identity for stories & feeds
          </p>
          <PersonaExport
            profile={profile}
            compatibility={compatibility}
            alignment={alignment}
          />
        </main>
      </div>
    </ThemeProvider>
  );
}
