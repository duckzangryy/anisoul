export const AESTHETIC_LABELS = [
  "main character energy",
  "villain arc incoming",
  "isekai protagonist",
  "background character vibes",
  "plot armor activated",
  "beach episode energy",
  "training arc mode",
  "power of friendship",
  "edgelord but make it cute",
  "comfort anime watcher",
  "shonen protagonist",
  "josei soul",
  "mecha pilot dreams",
  "magical girl potential",
  "slice of life philosopher",
  "cyberpunk wanderer",
  "isekai truck victim",
  "op listener",
  "sub only supremacist",
  "anime twitter refugee",
] as const;

export const VIBE_STATS = [
  { key: "touch_grass", label: "Touch Grass", emoji: "🌿" },
  { key: "depression_level", label: "Depression Level", emoji: "💔" },
  { key: "main_character_energy", label: "MC Energy", emoji: "⚡" },
  { key: "weeb_intensity", label: "Weeb Intensity", emoji: "🔥" },
  { key: "romance_luck", label: "Romance Luck", emoji: "💕" },
  { key: "plot_twist_survival", label: "Plot Twist Survival", emoji: "🎭" },
] as const;

export type VibeStatKey = (typeof VIBE_STATS)[number]["key"];

export function generatePersonalityLabels(seed: string, count = 3): string[] {
  const hash = seed.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const labels = [...AESTHETIC_LABELS];
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    const idx = (hash + i * 7) % labels.length;
    const label = labels.splice(idx, 1)[0];
    if (label) result.push(label);
  }
  return result;
}

export function generateVibeStats(seed: string): Record<VibeStatKey, number> {
  const hash = seed.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const stats = {} as Record<VibeStatKey, number>;
  VIBE_STATS.forEach((stat, i) => {
    stats[stat.key] = ((hash + i * 13) % 97) + 3;
  });
  return stats;
}

export function calculateCompatibility(
  profileA: { favorite_anime?: string | null; favorite_waifu?: string | null; theme_id?: string | null },
  profileB: { favorite_anime?: string | null; favorite_waifu?: string | null; theme_id?: string | null }
): number {
  let score = 50;
  if (profileA.favorite_anime && profileB.favorite_anime) {
    if (profileA.favorite_anime.toLowerCase() === profileB.favorite_anime.toLowerCase()) {
      score += 25;
    } else {
      score += 8;
    }
  }
  if (profileA.favorite_waifu && profileB.favorite_waifu) {
    if (profileA.favorite_waifu.toLowerCase() === profileB.favorite_waifu.toLowerCase()) {
      score += 15;
    }
  }
  if (profileA.theme_id && profileB.theme_id && profileA.theme_id === profileB.theme_id) {
    score += 10;
  }
  return Math.min(99, score + Math.floor(Math.random() * 5));
}
