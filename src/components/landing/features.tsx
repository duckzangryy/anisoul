"use client";

import { motion } from "framer-motion";
import { Palette, Share2, Users, Zap } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const features = [
  {
    icon: Palette,
    title: "5 Aesthetic Themes",
    description: "Cyberpunk, gothic, kawaii, lofi, vaporwave — customize colors, blur, and motion.",
  },
  {
    icon: Share2,
    title: "Persona Cards",
    description: "Export 9:16 PNG cards for stories. Waifu rank, vibe stats, compatibility scores.",
  },
  {
    icon: Users,
    title: "Social Discovery",
    description: "Follow, like, comment. Trending souls and compatibility matching.",
  },
  {
    icon: Zap,
    title: "Internet-Core UX",
    description: "Touch grass score, MC energy, depression level — emotionally expressive profiles.",
  },
];

export function Features() {
  const reduced = useReducedMotion();

  return (
    <section className="py-20 px-4">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-[var(--theme-text)] mb-12">
          Not a link-in-bio. An <span className="text-[var(--theme-primary)]">identity capsule</span>.
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={reduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <GlassCard className="h-full">
                <f.icon className="h-8 w-8 text-[var(--theme-primary)] mb-3" />
                <h3 className="font-semibold text-[var(--theme-text)]">{f.title}</h3>
                <p className="mt-2 text-sm text-[var(--theme-muted)]">{f.description}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
