import type { Metadata, Viewport } from "next";
import { Outfit, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/theme-provider";

const outfit = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AniSoul — Anime Identity Capsule",
    template: "%s | AniSoul",
  },
  description:
    "Create your anime identity page. Shareable profiles, persona cards, vibe stats, and compatibility matching for the modern otaku internet.",
  keywords: ["anime", "profile", "otaku", "persona card", "social identity"],
  openGraph: {
    title: "AniSoul — Anime Identity Capsule",
    description: "Your soul, anime-coded. Build & share your anime identity.",
    type: "website",
    siteName: "AniSoul",
  },
  twitter: {
    card: "summary_large_image",
    title: "AniSoul — Anime Identity Capsule",
    description: "Your soul, anime-coded.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${spaceGrotesk.variable} dark h-full`}>
      <body className="min-h-full antialiased">
        <ThemeProvider themeId="vaporwave">{children}</ThemeProvider>
      </body>
    </html>
  );
}
