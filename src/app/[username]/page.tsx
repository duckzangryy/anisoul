import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getProfileByUsername,
  enrichProfileWithVibes,
} from "@/lib/services/profiles";
import { getCompatibilityScore, isFollowing, hasLiked } from "@/lib/services/social";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProfileBackground } from "@/components/profile/profile-background";
import { ProfileInteractive } from "@/components/profile/profile-interactive";
import { layout } from "@/lib/layout/containers";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const supabase = await createClient();
  const profile = await getProfileByUsername(supabase, username);

  return {
    title: profile?.display_name ?? `@${username}`,
    description: profile?.bio ?? `Check out ${username}'s anime identity on AniSoul`,
    openGraph: {
      title: `${profile?.display_name ?? username} | AniSoul`,
      description: profile?.bio ?? undefined,
      images: profile?.avatar_url ? [{ url: profile.avatar_url }] : undefined,
    },
  };
}

export default async function ProfilePage({ params }: PageProps) {
  const { username } = await params;
  const reserved = ["explore", "trending", "dashboard", "auth", "api", "onboarding"];
  if (reserved.includes(username)) notFound();

  const supabase = await createClient();
  let profile = await getProfileByUsername(supabase, username);
  if (!profile) notFound();
  profile = enrichProfileWithVibes(profile);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let compatibility: number | null = null;
  let following = false;
  let liked = false;
  let isOwner = false;

  if (user) {
    const { data: myProfileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();
    const myProfile = myProfileData as typeof profile | null;

    if (myProfile) {
      isOwner = myProfile.user_id === profile.user_id;
      if (!isOwner) {
        compatibility = getCompatibilityScore(enrichProfileWithVibes(myProfile), profile);
        following = await isFollowing(supabase, user.id, profile.id);
        liked = await hasLiked(supabase, user.id, profile.id);
      }
    }
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).rpc("increment_view_count", { profile_uuid: profile.id });
  } catch {
    /* RPC optional */
  }

  const { data: userProfile } = user
    ? await supabase.from("profiles").select("username").eq("user_id", user.id).maybeSingle()
    : { data: null };

  return (
    <ThemeProvider themeId={profile.theme_id} custom={profile.theme_custom}>
      <ProfileBackground profile={profile} />
      <div className="relative min-h-screen flex flex-col">
        <Navbar user={userProfile} />
        <main className={`relative flex-1 pt-16 ${layout.wide}`}>
          <ProfileInteractive
            profile={profile}
            isOwner={isOwner}
            isFollowing={following}
            hasLiked={liked}
            compatibility={compatibility}
          />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}
