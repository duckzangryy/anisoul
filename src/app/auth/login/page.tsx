"use client";

import { Suspense, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, signInWithMagicLink } from "@/app/actions/auth";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthAlert, AUTH_ERROR_MESSAGES } from "@/components/auth/auth-alert";
import { GlassCard } from "@/components/ui/glass-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const urlError = searchParams.get("error");

  const urlErrorMessage = urlError ? AUTH_ERROR_MESSAGES[urlError] ?? AUTH_ERROR_MESSAGES.auth : null;

  function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await signIn(formData, next);
      if (!result.success) {
        setMessage({ type: "error", text: result.error });
        return;
      }
      if (result.redirectTo) {
        router.push(result.redirectTo);
        router.refresh();
      }
    });
  }

  function handleMagicLink() {
    setMessage(null);
    startTransition(async () => {
      const result = await signInWithMagicLink(email);
      if (!result.success) {
        setMessage({ type: "error", text: result.error });
        return;
      }
      setMessage({ type: "success", text: "Check your email for the magic link!" });
      if (result.redirectTo) router.push(result.redirectTo);
    });
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to your anime soul"
      footer={
        <>
          New here?{" "}
          <Link href="/auth/signup" className="text-[var(--theme-primary)] hover:underline">
            Create your soul
          </Link>
        </>
      }
    >
      <GlassCard className="space-y-4">
        {urlErrorMessage ? <AuthAlert variant="error" message={urlErrorMessage} /> : null}
        {message ? (
          <AuthAlert variant={message.type === "error" ? "error" : "success"} message={message.text} />
        ) : null}

        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            name="email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            id="email"
          />
          <Input
            name="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            id="password"
          />
          <Button type="submit" className="w-full" loading={pending}>
            Log in
          </Button>
          <Button
            type="button"
            variant="glass"
            className="w-full"
            onClick={handleMagicLink}
            disabled={!email || pending}
          >
            Magic link instead
          </Button>
        </form>
      </GlassCard>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--theme-primary)] border-t-transparent" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
