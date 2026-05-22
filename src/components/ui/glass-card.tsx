"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
}

export function GlassCard({ children, className, hover = true, glow }: GlassCardProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={
        hover && !reduced
          ? { y: -4, transition: { duration: 0.2 } }
          : undefined
      }
      className={cn(
        "glass-panel rounded-2xl p-5 lg:p-6",
        glow && "shadow-[0_0_40px_-10px_var(--theme-glow)]",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
