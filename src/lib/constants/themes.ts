export type ThemeId =
  | "cyberpunk"
  | "gothic"
  | "kawaii"
  | "lofi"
  | "vaporwave";

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  emoji: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    muted: string;
    glow: string;
  };
  gradient: string;
  fontFamily: string;
  blurIntensity: number;
  animationSpeed: "slow" | "normal" | "fast";
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  cyberpunk: {
    id: "cyberpunk",
    name: "Cyberpunk",
    description: "Neon streets, chrome dreams",
    emoji: "⚡",
    colors: {
      primary: "#00f0ff",
      secondary: "#ff00aa",
      accent: "#ffe600",
      background: "#0a0a12",
      surface: "rgba(0, 240, 255, 0.08)",
      text: "#e8f4ff",
      muted: "#6b7a99",
      glow: "#00f0ff",
    },
    gradient: "linear-gradient(135deg, #0a0a12 0%, #1a0033 50%, #0a1628 100%)",
    fontFamily: "var(--font-display)",
    blurIntensity: 12,
    animationSpeed: "fast",
  },
  gothic: {
    id: "gothic",
    name: "Gothic Anime",
    description: "Dark elegance, crimson souls",
    emoji: "🥀",
    colors: {
      primary: "#8b0000",
      secondary: "#4a0e4e",
      accent: "#c9a227",
      background: "#0d0a0f",
      surface: "rgba(139, 0, 0, 0.1)",
      text: "#f0e6e8",
      muted: "#7a6b72",
      glow: "#8b0000",
    },
    gradient: "linear-gradient(160deg, #0d0a0f 0%, #1a0a14 40%, #0f0818 100%)",
    fontFamily: "var(--font-display)",
    blurIntensity: 16,
    animationSpeed: "slow",
  },
  kawaii: {
    id: "kawaii",
    name: "Pastel Kawaii",
    description: "Soft pink dreams & sparkles",
    emoji: "🌸",
    colors: {
      primary: "#ff9ecd",
      secondary: "#b8a9ff",
      accent: "#7ee8fa",
      background: "#1a1225",
      surface: "rgba(255, 158, 205, 0.12)",
      text: "#fff5fb",
      muted: "#c4a8c8",
      glow: "#ff9ecd",
    },
    gradient: "linear-gradient(145deg, #1a1225 0%, #2d1a35 50%, #1a2535 100%)",
    fontFamily: "var(--font-body)",
    blurIntensity: 20,
    animationSpeed: "normal",
  },
  lofi: {
    id: "lofi",
    name: "Lofi Anime",
    description: "Rainy windows, study vibes",
    emoji: "🌧️",
    colors: {
      primary: "#7eb8a4",
      secondary: "#c4a882",
      accent: "#e8b4a0",
      background: "#141820",
      surface: "rgba(126, 184, 164, 0.1)",
      text: "#e8ebe4",
      muted: "#8a9488",
      glow: "#7eb8a4",
    },
    gradient: "linear-gradient(180deg, #141820 0%, #1e2428 50%, #182028 100%)",
    fontFamily: "var(--font-body)",
    blurIntensity: 14,
    animationSpeed: "slow",
  },
  vaporwave: {
    id: "vaporwave",
    name: "Vaporwave",
    description: "Retro grids, sunset nostalgia",
    emoji: "🌴",
    colors: {
      primary: "#ff71ce",
      secondary: "#01cdfe",
      accent: "#b967ff",
      background: "#1a0a2e",
      surface: "rgba(255, 113, 206, 0.1)",
      text: "#fff0f8",
      muted: "#b08cc4",
      glow: "#ff71ce",
    },
    gradient: "linear-gradient(135deg, #1a0a2e 0%, #2d1b4e 30%, #1a2a4e 70%, #0f1a3d 100%)",
    fontFamily: "var(--font-display)",
    blurIntensity: 10,
    animationSpeed: "normal",
  },
};

export const THEME_LIST = Object.values(THEMES);
