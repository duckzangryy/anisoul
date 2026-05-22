export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50MB

export const MEDIA_BUCKETS = {
  avatars: "avatars",
  banners: "banners",
  backgrounds: "backgrounds",
  music: "music",
} as const;

export type MediaSlot = keyof typeof MEDIA_BUCKETS;

export const IMAGE_MIME = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
] as const;

export const VIDEO_MIME = ["video/mp4", "video/webm"] as const;

export const AUDIO_MIME = ["audio/mpeg", "audio/mp3"] as const;

export const SLOT_RULES: Record<
  MediaSlot,
  {
    mimes: readonly string[];
    maxBytes: number;
    maxWidth?: number;
    maxHeight?: number;
  }
> = {
  avatars: { mimes: IMAGE_MIME, maxBytes: 8 * 1024 * 1024, maxWidth: 1024, maxHeight: 1024 },
  banners: {
    mimes: [...IMAGE_MIME, ...VIDEO_MIME],
    maxBytes: MAX_UPLOAD_BYTES,
    maxWidth: 2560,
    maxHeight: 1440,
  },
  backgrounds: {
    mimes: [...IMAGE_MIME, ...VIDEO_MIME],
    maxBytes: MAX_UPLOAD_BYTES,
    maxWidth: 3840,
    maxHeight: 2160,
  },
  music: { mimes: AUDIO_MIME, maxBytes: 15 * 1024 * 1024 },
};

export function isAnimatedMime(mime: string): boolean {
  return mime === "image/gif" || VIDEO_MIME.includes(mime as (typeof VIDEO_MIME)[number]);
}
