"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/app/actions/auth";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthAlert } from "@/components/auth/auth-alert";
import { GlassCard } from "@/components/ui/glass-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function SignupPage() {
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") ?? "");
    const username = (formData.get("username") as string)?.toLowerCase().replace(/[^a-z0-9_]/g, "");
    formData.set("username", username);

    startTransition(async () => {
      const result = await signUp(formData);
      if (!result.success) {
        setMessage({ type: "error", text: result.error });
        return;
      }
      if (result.redirectTo) {
        const url =
          result.redirectTo === "/auth/check-email" && email
            ? `/auth/check-email?email=${encodeURIComponent(email)}`
            : result.redirectTo;
        router.push(url);
        router.refresh();
      }
    });
  }

  return (
    <AuthShell
      title="Create your soul"
      subtitle="Claim your username — we'll send a confirmation email"
      footer={
        <>
          Already have a soul?{" "}
          <Link href="/auth/login" className="text-[var(--theme-primary)] hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <GlassCard>
        {message ? (
          <AuthAlert
            variant={message.type === "error" ? "error" : "success"}
            message={message.text}
            className="mb-4"
          />
        ) : null}

        <form onSubmit={handleSignup} className="space-y-4">
          <Input
            name="username"
            label="Username"
            placeholder="your_anime_soul"
            required
            minLength={3}
            maxLength={24}
            pattern="[a-z0-9_]+"
            title="Lowercase letters, numbers, underscores only"
            autoComplete="username"
            id="username"
          />
          <Input
            name="email"
            label="Email"
            type="email"
            required
            autoComplete="email"
            id="email"
          />
          <Input
            name="password"
            label="Password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            id="password"
          />
          <p className="text-xs text-[var(--theme-muted)]">
            By signing up you agree to receive a verification email. Your username is saved and
            applied automatically after you confirm.
          </p>
          <Button type="submit" className="w-full" loading={pending}>
            Begin your arc
          </Button>
        </form>
      </GlassCard>
    </AuthShell>
  );
}
