"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function Hero() {
  const reduced = useReducedMotion();

  return (
    <section className="relative min-h-[85vh] flex flex-col items-center justify-center px-4 pt-24 pb-16 text-center">
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-3xl"
      >
        <motion.p
          className="inline-flex items-center gap-2 rounded-full border border-[var(--theme-primary)]/30 bg-[var(--theme-primary)]/10 px-4 py-1.5 text-sm text-[var(--theme-primary)] mb-6"
          animate={reduced ? undefined : { boxShadow: ["0 0 20px transparent", "0 0 30px var(--theme-glow)", "0 0 20px transparent"] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <Sparkles className="h-4 w-4" />
          anime identity capsule for the internet generation
        </motion.p>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
          <span className="text-[var(--theme-text)]">Your soul,</span>
          <br />
          <span className="bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-accent)] to-[var(--theme-secondary)] bg-clip-text text-transparent">
            anime-coded.
          </span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-[var(--theme-muted)] max-w-xl mx-auto leading-relaxed">
          Build a shareable anime identity page. Express your waifu rank, vibe stats, and
          aesthetic — then drop your Persona Card on every feed.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/auth/signup">
            <Button size="lg">
              Create Your Soul
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
          <Link href="/explore">
            <Button variant="glass" size="lg">
              Explore Souls
            </Button>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
