"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Rocket } from "lucide-react";
import { completeOnboarding } from "@/app/actions/auth";
import { AuthAlert } from "@/components/auth/auth-alert";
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
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils/cn";

const STEPS = [
  { id: "identity", title: "Identity", desc: "Who are you in the anime internet?" },
  { id: "aesthetic", title: "Aesthetic", desc: "Pick your visual soul" },
  { id: "media", title: "Media", desc: "Avatar, banner & vibe" },
  { id: "launch", title: "Launch", desc: "Review and go live" },
] as const;

interface OnboardingWizardProps {
  initialUsername: string;
  initialThemeId?: ThemeId;
}

export function OnboardingWizard({
  initialUsername,
  initialThemeId = "vaporwave",
}: OnboardingWizardProps) {
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const reduced = useReducedMotion();

  const [form, setForm] = useState<PreviewState>({
    username: initialUsername,
    display_name: "",
    bio: "",
    favorite_anime: "",
    favorite_waifu: "",
    theme_id: initialThemeId,
    mood: "",
    avatar_url: null,
    banner_url: null,
  });

  function update<K extends keyof PreviewState>(key: K, value: PreviewState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleLaunch() {
    setError("");
    const fd = new FormData();
    fd.set("username", form.username);
    fd.set("display_name", form.display_name);
    fd.set("bio", form.bio);
    fd.set("favorite_anime", form.favorite_anime);
    fd.set("favorite_waifu", form.favorite_waifu);
    fd.set("theme_id", form.theme_id);
    fd.set("mood", form.mood ?? "");

    startTransition(async () => {
      const result = await completeOnboarding(fd);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.push(result.redirectTo ?? "/dashboard");
      router.refresh();
    });
  }

  const current = STEPS[step];

  return (
    <div className={cn(layout.split, "pt-20 pb-16 lg:pt-24")}>
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 xl:gap-16">
        {/* Form column */}
        <div className={layout.formCol}>
          <SectionHeader
            step={`Step ${step + 1} of ${STEPS.length}`}
            title={current.title}
            description={current.desc}
          />

          {/* Progress */}
          <div className="flex gap-2 mb-8">
            {STEPS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(i)}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-all",
                  i <= step ? "bg-[var(--theme-primary)]" : "bg-white/10"
                )}
                aria-label={`Go to ${s.title}`}
              />
            ))}
          </div>

          {error ? <AuthAlert variant="error" message={error} className="mb-6" /> : null}

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={reduced ? false : { opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? undefined : { opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
            >
              {current.id === "identity" && (
                <GlassCard className="space-y-5 p-6 sm:p-8">
                  <Input
                    label="Username"
                    value={form.username}
                    onChange={(e) =>
                      update(
                        "username",
                        e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")
                      )
                    }
                    required
                    id="ob-username"
                  />
                  <Input
                    label="Display name"
                    value={form.display_name}
                    onChange={(e) => update("display_name", e.target.value)}
                    id="ob-display"
                  />
                  <Input
                    label="Mood / status"
                    value={form.mood ?? ""}
                    onChange={(e) => update("mood", e.target.value)}
                    placeholder="main character energy"
                    id="ob-mood"
                  />
                  <div>
                    <label htmlFor="ob-bio" className="text-sm text-[var(--theme-muted)]">
                      Bio
                    </label>
                    <textarea
                      id="ob-bio"
                      rows={3}
                      value={form.bio}
                      onChange={(e) => update("bio", e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-[var(--theme-text)] text-base focus:ring-2 focus:ring-[var(--theme-primary)]/20"
                      placeholder="your anime identity..."
                    />
                  </div>
                  <Input
                    label="Favorite anime"
                    value={form.favorite_anime}
                    onChange={(e) => update("favorite_anime", e.target.value)}
                    id="ob-anime"
                  />
                  <Input
                    label="Waifu / husbando"
                    value={form.favorite_waifu}
                    onChange={(e) => update("favorite_waifu", e.target.value)}
                    id="ob-waifu"
                  />
                </GlassCard>
              )}

              {current.id === "aesthetic" && (
                <GlassCard className="p-6 sm:p-8">
                  <ThemeSelector
                    value={form.theme_id}
                    onChange={(id) => update("theme_id", id)}
                  />
                </GlassCard>
              )}

              {current.id === "media" && (
                <GlassCard className="space-y-6 p-6 sm:p-8">
                  <MediaUploader
                    slot="avatars"
                    label="Avatar"
                    hint="PNG, JPG, WebP, GIF · max 8MB"
                    currentUrl={form.avatar_url}
                    onUploaded={(url) => update("avatar_url", url)}
                  />
                  <MediaUploader
                    slot="banners"
                    label="Banner"
                    hint="Image, GIF, or short video · max 50MB"
                    aspect="banner"
                    currentUrl={form.banner_url}
                    onUploaded={(url) => update("banner_url", url)}
                  />
                  <MediaUploader
                    slot="backgrounds"
                    label="Page background (optional)"
                    hint="Full profile backdrop · image, GIF, or video"
                    aspect="wide"
                    onUploaded={() => {}}
                  />
                </GlassCard>
              )}

              {current.id === "launch" && (
                <GlassCard className="p-6 sm:p-8 text-center space-y-4">
                  <Rocket className="h-12 w-12 mx-auto text-[var(--theme-primary)]" />
                  <p className="text-[var(--theme-muted)]">
                    Your soul <strong className="text-[var(--theme-text)]">@{form.username}</strong>{" "}
                    is ready to enter the timeline.
                  </p>
                </GlassCard>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-between mt-8 gap-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                disabled={step === 0 && form.username.length < 3}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={handleLaunch} loading={pending}>
                Launch my soul
              </Button>
            )}
          </div>
        </div>

        {/* Live preview — sticky on desktop */}
        <div className={cn(layout.previewCol, "hidden lg:block")}>
          <ProfileLivePreview state={form} />
        </div>
      </div>

      {/* Mobile preview */}
      <div className="lg:hidden mt-8">
        <ProfileLivePreview state={form} />
      </div>
    </div>
  );
}
