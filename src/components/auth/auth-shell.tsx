"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { AnimatedGradient } from "@/components/effects/animated-gradient";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface AuthShellProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  footer?: React.ReactNode;
}

export function AuthShell({ children, title, subtitle, footer }: AuthShellProps) {
  const reduced = useReducedMotion();

  return (
    <div className="relative min-h-screen flex flex-col">
      <AnimatedGradient />
      <div className="relative flex-1 flex flex-col items-center justify-center px-4 py-24">
        <Link href="/" className="absolute top-6 left-6 flex items-center gap-2 text-sm text-[var(--theme-muted)] hover:text-[var(--theme-primary)] transition">
          <span aria-hidden>✦</span>
          <span className="font-semibold text-[var(--theme-text)]">AniSoul</span>
        </Link>

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--theme-text)]">{title}</h1>
            <p className="mt-2 text-sm text-[var(--theme-muted)]">{subtitle}</p>
          </div>
          {children}
        </motion.div>
        {footer ? <div className="mt-8 text-center text-sm text-[var(--theme-muted)]">{footer}</div> : null}
      </div>
    </div>
  );
}
