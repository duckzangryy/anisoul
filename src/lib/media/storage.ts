import type { MediaSlot } from "./constants";
import { MEDIA_BUCKETS } from "./constants";

export function buildStoragePath(
  userId: string,
  slot: MediaSlot,
  ext: string
): string {
  const safeExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase() || "bin";
  return `${userId}/${slot}-${Date.now()}.${safeExt}`;
}

export function getPublicMediaUrl(bucket: string, path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${base}/storage/v1/object/public/${bucket}/${path}`;
}

export function getBucketForSlot(slot: MediaSlot): string {
  return MEDIA_BUCKETS[slot];
}

export function extensionFromMime(mime: string): string {
  const map: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif",
    "video/mp4": "mp4",
    "video/webm": "webm",
    "audio/mpeg": "mp3",
    "audio/mp3": "mp3",
  };
  return map[mime] ?? "bin";
}
