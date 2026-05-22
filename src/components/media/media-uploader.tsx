"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { Upload, Loader2, X, Film, ImageIcon, Music } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { validateMediaFile, validateImageDimensions } from "@/lib/media/validation";
import { compressImage } from "@/lib/media/compress";
import { SLOT_RULES, type MediaSlot } from "@/lib/media/constants";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface MediaUploaderProps {
  slot: MediaSlot;
  label: string;
  hint?: string;
  currentUrl?: string | null;
  aspect?: "square" | "banner" | "wide";
  onUploaded: (url: string, mediaType?: string) => void;
  onClear?: () => void;
}

const aspectClass = {
  square: "aspect-square max-h-48",
  banner: "aspect-[21/9] min-h-[120px]",
  wide: "aspect-video min-h-[140px]",
};

export function MediaUploader({
  slot,
  label,
  hint,
  currentUrl,
  aspect = slot === "avatars" ? "square" : "banner",
  onUploaded,
  onClear,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const reduced = useReducedMotion();

  const accept = SLOT_RULES[slot].mimes.join(",");

  const upload = useCallback(
    async (file: File) => {
      setError("");
      const validation = validateMediaFile(file, slot);
      if (!validation.valid) {
        setError(validation.error ?? "Invalid file");
        return;
      }

      const rules = SLOT_RULES[slot];
      if (rules.maxWidth && rules.maxHeight) {
        const dimCheck = await validateImageDimensions(file, rules.maxWidth, rules.maxHeight);
        if (!dimCheck.valid) {
          setError(dimCheck.error ?? "Invalid dimensions");
          return;
        }
      }

      setUploading(true);
      try {
        let payload: Blob | File = file;
        if (file.type.startsWith("image/") && file.type !== "image/gif") {
          payload = await compressImage(file, {
            maxWidth: rules.maxWidth ?? 1920,
            maxHeight: rules.maxHeight ?? 1080,
          });
        }

        const fd = new FormData();
        fd.append("file", payload, file.name);
        fd.append("slot", slot);

        const res = await fetch("/api/media/upload", { method: "POST", body: fd });
        const json = await res.json();

        if (!res.ok) {
          setError(json.error ?? "Upload failed");
          return;
        }

        onUploaded(json.url, json.mediaType);
        setPreview(json.url);
      } catch {
        setError("Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [slot, onUploaded]
  );

  const displayUrl = preview ?? currentUrl;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-[var(--theme-text)]">{label}</label>
        {displayUrl && onClear ? (
          <button
            type="button"
            onClick={() => {
              setPreview(null);
              onClear();
            }}
            className="text-xs text-[var(--theme-muted)] hover:text-red-400 flex items-center gap-1"
          >
            <X className="h-3 w-3" /> Remove
          </button>
        ) : null}
      </div>
      {hint ? <p className="text-xs text-[var(--theme-muted)]">{hint}</p> : null}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className={cn(
          "relative w-full rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.03]",
          "hover:border-[var(--theme-primary)]/40 hover:bg-white/[0.06] transition-all overflow-hidden group",
          aspectClass[aspect],
          !reduced && "hover:shadow-[0_0_40px_-12px_var(--theme-glow)]"
        )}
      >
        {displayUrl ? (
          <>
            {displayUrl.match(/\.(mp4|webm)(\?|$)/i) ? (
              <video
                src={displayUrl}
                className="absolute inset-0 h-full w-full object-cover"
                muted
                loop
                playsInline
                autoPlay={!reduced}
              />
            ) : (
              <Image src={displayUrl} alt="" fill className="object-cover" sizes="400px" unoptimized={displayUrl.endsWith(".gif")} />
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
              <Upload className="h-8 w-8 text-white" />
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[var(--theme-muted)]">
            {uploading ? (
              <Loader2 className="h-8 w-8 animate-spin text-[var(--theme-primary)]" />
            ) : slot === "music" ? (
              <Music className="h-8 w-8" />
            ) : slot === "backgrounds" || slot === "banners" ? (
              <Film className="h-8 w-8" />
            ) : (
              <ImageIcon className="h-8 w-8" />
            )}
            <span className="text-sm">Click to upload</span>
            <span className="text-xs opacity-70">Max 50MB</span>
          </div>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void upload(f);
          e.target.value = "";
        }}
      />

      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  );
}
