"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { updateProfile } from "@/app/actions/profile";
import { Navbar } from "@/components/layout/navbar";
import { PageShell } from "@/components/layout/page-shell";
import { GlassCard } from "@/components/ui/glass-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { ThemeSelector } from "@/components/theme/theme-selector";
import { MediaUploader } from "@/components/media/media-uploader";
import {
  ProfileLivePreview,
  type PreviewState,
} from "@/components/profile/profile-live-preview";
import { layout } from "@/lib/layout/containers";
import type { ThemeId } from "@/lib/constants/themes";
import type { Profile } from "@/types/database";
import { cn } from "@/lib/utils/cn";

export default function EditProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [themeId, setThemeId] = useState<ThemeId>("vaporwave");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth/login?next=/dashboard/edit");
        return;
      }
      const { data } = await supabase.from("profiles").select("*").eq("user_id", user.id).single();
      if (data) {
        const p = data as Profile;
        setProfile(p);
        setThemeId((p.theme_id as ThemeId) || "vaporwave");
        setPreview({
          username: p.username,
          display_name: p.display_name ?? "",
          bio: p.bio ?? "",
          favorite_anime: p.favorite_anime ?? "",
          favorite_waifu: p.favorite_waifu ?? "",
          theme_id: (p.theme_id as ThemeId) || "vaporwave",
          mood: p.mood ?? "",
          avatar_url: p.avatar_url,
          banner_url: p.banner_url,
        });
      }
    }
    load();
  }, [router]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.set("theme_id", themeId);
    form.set("mood", preview?.mood ?? "");
    startTransition(async () => {
      const result = await updateProfile(form);
      if (result.error) setError(result.error);
      else router.push("/dashboard");
    });
  }

  if (!profile || !preview) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-[var(--theme-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  const links = profile.social_links ?? {};

  return (
    <PageShell variant="immersive" showGradient>
      <Navbar user={{ username: profile.username }} />
      <div className={cn(layout.split, "pt-20 pb-16")}>
        <div className="flex flex-col lg:flex-row gap-10 xl:gap-16">
          <div className={layout.formCol}>
            <SectionHeader
              title="Edit your soul"
              description="Update identity, media, and aesthetic — changes reflect live in the preview."
            />
            <form onSubmit={handleSubmit} className="space-y-6">
              <GlassCard className="space-y-5 p-6 sm:p-8">
                <h2 className="font-semibold text-lg">Media</h2>
                <MediaUploader
                  slot="avatars"
                  label="Avatar"
                  currentUrl={preview.avatar_url}
                  onUploaded={(url) => {
                    setPreview((p) => (p ? { ...p, avatar_url: url } : p));
                  }}
                />
                <MediaUploader
                  slot="banners"
                  label="Banner"
                  aspect="banner"
                  currentUrl={preview.banner_url}
                  onUploaded={(url) => {
                    setPreview((p) => (p ? { ...p, banner_url: url } : p));
                  }}
                />
                <MediaUploader
                  slot="backgrounds"
                  label="Profile background"
                  aspect="wide"
                  currentUrl={profile.background_url}
                  hint="Image, GIF, or looping video"
                  onUploaded={() => router.refresh()}
                />
                <MediaUploader
                  slot="music"
                  label="Profile music (MP3)"
                  hint="Max 15MB"
                  onUploaded={() => router.refresh()}
                />
              </GlassCard>

              <GlassCard className="space-y-4 p-6 sm:p-8">
                <h2 className="font-semibold text-lg">Identity</h2>
                <Input name="username" label="Username" defaultValue={profile.username} required />
                <Input
                  name="display_name"
                  label="Display Name"
                  defaultValue={profile.display_name ?? ""}
                  onChange={(e) =>
                    setPreview((p) => (p ? { ...p, display_name: e.target.value } : p))
                  }
                />
                <Input
                  label="Mood"
                  value={preview.mood ?? ""}
                  onChange={(e) => setPreview((p) => (p ? { ...p, mood: e.target.value } : p))}
                  id="mood"
                />
                <div>
                  <label className="text-sm text-[var(--theme-muted)]">Bio</label>
                  <textarea
                    name="bio"
                    defaultValue={profile.bio ?? ""}
                    rows={4}
                    onChange={(e) => setPreview((p) => (p ? { ...p, bio: e.target.value } : p))}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base"
                  />
                </div>
                <Input name="favorite_anime" label="Favorite Anime" defaultValue={profile.favorite_anime ?? ""} />
                <Input name="favorite_waifu" label="Waifu" defaultValue={profile.favorite_waifu ?? ""} />
                <Input name="music_embed_url" label="Music embed URL" defaultValue={profile.music_embed_url ?? ""} />
              </GlassCard>

              <GlassCard className="p-6 sm:p-8">
                <h2 className="font-semibold text-lg mb-4">Theme</h2>
                <ThemeSelector
                  value={themeId}
                  onChange={(id) => {
                    setThemeId(id);
                    setPreview((p) => (p ? { ...p, theme_id: id } : p));
                  }}
                />
              </GlassCard>

              <GlassCard className="space-y-4 p-6 sm:p-8">
                <h2 className="font-semibold text-lg">Social</h2>
                <Input name="twitter" label="Twitter / X" defaultValue={links.twitter ?? ""} />
                <Input name="discord" label="Discord" defaultValue={links.discord ?? ""} />
                <Input name="instagram" label="Instagram" defaultValue={links.instagram ?? ""} />
                <Input name="tiktok" label="TikTok" defaultValue={links.tiktok ?? ""} />
                <Input name="youtube" label="YouTube" defaultValue={links.youtube ?? ""} />
                <Input name="twitch" label="Twitch" defaultValue={links.twitch ?? ""} />
                <Input name="website" label="Website" defaultValue={links.website ?? ""} />
              </GlassCard>

              {error ? <p className="text-red-400 text-sm">{error}</p> : null}
              <Button type="submit" loading={pending} size="lg" className="w-full sm:w-auto">
                Save changes
              </Button>
            </form>
          </div>

          <div className={cn(layout.previewCol, "hidden lg:block")}>
            <ProfileLivePreview state={preview} />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
