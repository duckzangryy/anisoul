import { cn } from "@/lib/utils/cn";

interface SectionHeaderProps {
  title: string;
  description?: string;
  step?: string;
  className?: string;
}

export function SectionHeader({ title, description, step, className }: SectionHeaderProps) {
  return (
    <div className={cn("mb-6 lg:mb-8", className)}>
      {step ? (
        <p className="text-xs font-medium tracking-widest uppercase text-[var(--theme-primary)] mb-2">
          {step}
        </p>
      ) : null}
      <h2 className="text-display-sm font-bold text-[var(--theme-text)]">{title}</h2>
      {description ? (
        <p className="mt-2 text-base text-[var(--theme-muted)] max-w-2xl leading-relaxed">
          {description}
        </p>
      ) : null}
    </div>
  );
}
