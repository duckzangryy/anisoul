import { cn } from "@/lib/utils/cn";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "neon" | "glass";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variant === "default" && "bg-white/10 text-[var(--theme-text)]",
        variant === "neon" &&
          "border border-[var(--theme-primary)]/40 bg-[var(--theme-primary)]/10 text-[var(--theme-primary)]",
        variant === "glass" && "bg-white/5 backdrop-blur border border-white/10 text-[var(--theme-muted)]",
        className
      )}
    >
      {children}
    </span>
  );
}
