"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils/cn";

interface AnimatedGradientProps {
  className?: string;
}

export function AnimatedGradient({ className }: AnimatedGradientProps) {
  const reduced = useReducedMotion();

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      <motion.div
        className="absolute -left-1/4 -top-1/4 h-[60%] w-[60%] rounded-full opacity-30 blur-[100px]"
        style={{ background: "var(--theme-primary)" }}
        animate={
          reduced
            ? undefined
            : {
                x: [0, 80, 0],
                y: [0, 40, 0],
                scale: [1, 1.1, 1],
              }
        }
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-1/4 -right-1/4 h-[50%] w-[50%] rounded-full opacity-25 blur-[90px]"
        style={{ background: "var(--theme-secondary)" }}
        animate={
          reduced
            ? undefined
            : {
                x: [0, -60, 0],
                y: [0, -30, 0],
                scale: [1, 1.15, 1],
              }
        }
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute left-1/2 top-1/3 h-[35%] w-[35%] -translate-x-1/2 rounded-full opacity-20 blur-[80px]"
        style={{ background: "var(--theme-accent)" }}
        animate={
          reduced
            ? undefined
            : { scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15] }
        }
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
