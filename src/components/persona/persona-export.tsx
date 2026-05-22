"use client";

import { useRef, useState, useCallback } from "react";
import { toPng } from "html-to-image";
import { Download, Share2 } from "lucide-react";
import { PersonaCard } from "./persona-card";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/types/database";

interface PersonaExportProps {
  profile: Profile;
  compatibility?: number;
  alignment?: string;
}

export function PersonaExport({ profile, compatibility, alignment }: PersonaExportProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  const exportPng = useCallback(async () => {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#0a0a12",
      });
      const link = document.createElement("a");
      link.download = `anisoul-${profile.username}-persona.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      console.error("Export failed", e);
    } finally {
      setExporting(false);
    }
  }, [profile.username]);

  const share = useCallback(async () => {
    if (navigator.share) {
      await navigator.share({
        title: `${profile.username}'s AniSoul Persona`,
        text: "Check out my anime identity card!",
        url: `${window.location.origin}/${profile.username}`,
      });
    }
  }, [profile.username]);

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="text-sm text-[var(--theme-muted)] text-center max-w-md">
        Animated preview — optimized for Instagram & Facebook stories (9:16)
      </p>
      <PersonaCard
        ref={cardRef}
        profile={profile}
        compatibility={compatibility}
        alignment={alignment}
      />
      <div className="flex flex-wrap gap-3 justify-center">
        <Button onClick={exportPng} loading={exporting} size="lg">
          <Download className="h-5 w-5" />
          Export PNG
        </Button>
        <Button variant="glass" onClick={share} size="lg">
          <Share2 className="h-5 w-5" />
          Share Link
        </Button>
      </div>
    </div>
  );
}
