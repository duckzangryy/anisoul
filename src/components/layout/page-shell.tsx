import { cn } from "@/lib/utils/cn";
import { layout } from "@/lib/layout/containers";
import { AnimatedGradient } from "@/components/effects/animated-gradient";
import { ParticleBackground } from "@/components/effects/particle-background";

type ShellVariant = "default" | "wide" | "split" | "immersive";

interface PageShellProps {
  children: React.ReactNode;
  variant?: ShellVariant;
  className?: string;
  showParticles?: boolean;
  showGradient?: boolean;
}

const variantClass: Record<ShellVariant, string> = {
  default: layout.content,
  wide: layout.wide,
  split: layout.split,
  immersive: "w-full",
};

export function PageShell({
  children,
  variant = "default",
  className,
  showParticles = false,
  showGradient = true,
}: PageShellProps) {
  return (
    <div className={cn(layout.page, "relative flex flex-col", className)}>
      {showGradient ? <AnimatedGradient /> : null}
      {showParticles ? (
        <ParticleBackground color="rgba(255, 113, 206, 0.35)" className="opacity-40" />
      ) : null}
      <div className="grid-overlay pointer-events-none absolute inset-0 opacity-30" aria-hidden />
      <div className={cn("relative flex-1 z-10", variantClass[variant])}>{children}</div>
    </div>
  );
}
