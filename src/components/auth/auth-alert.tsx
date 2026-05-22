import { cn } from "@/lib/utils/cn";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

type AlertVariant = "error" | "success" | "info";

const styles: Record<AlertVariant, string> = {
  error: "border-red-500/30 bg-red-500/10 text-red-300",
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  info: "border-[var(--theme-primary)]/30 bg-[var(--theme-primary)]/10 text-[var(--theme-primary)]",
};

const icons = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

interface AuthAlertProps {
  variant: AlertVariant;
  message: string;
  className?: string;
}

export function AuthAlert({ variant, message, className }: AuthAlertProps) {
  const Icon = icons[variant];
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2 rounded-xl border px-4 py-3 text-sm",
        styles[variant],
        className
      )}
    >
      <Icon className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
      <span>{message}</span>
    </div>
  );
}

export const AUTH_ERROR_MESSAGES: Record<string, string> = {
  exchange_failed: "Email confirmation link expired or invalid. Request a new link.",
  verify_failed: "Could not verify your email. Try signing in again.",
  missing_auth_params: "Invalid confirmation link.",
  no_user: "Session could not be established. Please log in.",
  unexpected: "Something went wrong. Please try again.",
  auth: "Authentication failed. Please try again.",
};
