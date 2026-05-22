"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { resendConfirmationEmail } from "@/app/actions/auth";
import { AuthAlert } from "@/components/auth/auth-alert";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function ResendEmailForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(
    null
  );
  const [pending, startTransition] = useTransition();

  function handleResend(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const result = await resendConfirmationEmail(email);
      if (!result.success) {
        setMessage({ type: "error", text: result.error });
        return;
      }
      setMessage({
        type: "success",
        text: "If that email is registered and unconfirmed, we sent another link.",
      });
    });
  }

  return (
    <form onSubmit={handleResend} className="space-y-3 text-left w-full pt-2 border-t border-white/10">
      <p className="text-xs text-[var(--theme-muted)]">Resend confirmation (uses same email quota)</p>
      <Input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        required
        id="resend-email"
        label="Email"
      />
      {message ? (
        <AuthAlert variant={message.type === "error" ? "error" : "success"} message={message.text} />
      ) : null}
      <Button type="submit" variant="secondary" size="sm" className="w-full" loading={pending}>
        Resend confirmation
      </Button>
    </form>
  );
}
