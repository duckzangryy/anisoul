import Link from "next/link";
import { Suspense } from "react";
import { Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { ResendEmailForm } from "@/components/auth/resend-email-form";

export const metadata = {
  title: "Check your email",
  description: "Confirm your email to activate your AniSoul account",
};

export default function CheckEmailPage() {
  return (
    <AuthShell
      title="Check your inbox"
      subtitle="We sent you a confirmation link. Click it to activate your soul."
      footer={
        <Link href="/auth/login" className="text-[var(--theme-primary)] hover:underline">
          Back to login
        </Link>
      }
    >
      <GlassCard className="text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--theme-primary)]/10 border border-[var(--theme-primary)]/30">
          <Mail className="h-8 w-8 text-[var(--theme-primary)]" aria-hidden />
        </div>
        <p className="text-sm text-[var(--theme-muted)] leading-relaxed">
          After confirming, you&apos;ll be signed in automatically and taken to set up your
          profile. The link expires in 24 hours.
        </p>
        <p className="text-xs text-amber-400/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 text-left">
          Seeing &quot;email rate limit exceeded&quot;? Supabase caps how many auth emails can be
          sent per hour. Wait ~60 minutes before signing up or resending again.
        </p>
        <Suspense fallback={null}>
          <ResendEmailForm />
        </Suspense>
        <p className="text-xs text-[var(--theme-muted)]">
          Wrong email?{" "}
          <Link href="/auth/signup" className="text-[var(--theme-primary)] hover:underline">
            Sign up again
          </Link>{" "}
          (after the limit resets)
        </p>
        <Link href="/">
          <Button variant="glass" className="w-full">
            Return home
          </Button>
        </Link>
      </GlassCard>
    </AuthShell>
  );
}
