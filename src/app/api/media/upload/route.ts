import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { validateMediaFile } from "@/lib/media/validation";
import {
  buildStoragePath,
  extensionFromMime,
  getBucketForSlot,
  getPublicMediaUrl,
} from "@/lib/media/storage";
import type { MediaSlot } from "@/lib/media/constants";
import { SLOT_RULES } from "@/lib/media/constants";

const VALID_SLOTS: MediaSlot[] = ["avatars", "banners", "backgrounds", "music"];

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const slot = formData.get("slot") as MediaSlot | null;

  if (!file || !slot || !VALID_SLOTS.includes(slot)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const validation = validateMediaFile(file, slot);
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const rules = SLOT_RULES[slot];
  if (rules.maxWidth && file.type.startsWith("image/") && file.type !== "image/gif") {
    // Server trusts client compression; dimension check optional on server without sharp
  }

  const ext = extensionFromMime(file.type);
  const path = buildStoragePath(user.id, slot, ext);
  const bucket = getBucketForSlot(slot);

  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(path, buffer, {
      contentType: file.type,
      upsert: true,
      cacheControl: "3600",
    });

  if (uploadError) {
    console.error("[media/upload]", uploadError.message);
    return NextResponse.json(
      { error: uploadError.message || "Upload failed" },
      { status: 500 }
    );
  }

  const publicUrl = getPublicMediaUrl(bucket, path);

  const profileFieldMap: Partial<
    Record<MediaSlot, { field: string; mediaType?: string }>
  > = {
    avatars: { field: "avatar_url", mediaType: validation.mediaType },
    banners: { field: "banner_url", mediaType: validation.mediaType },
    backgrounds: { field: "background_url", mediaType: validation.mediaType },
    music: { field: "music_file_url" },
  };

  const mapping = profileFieldMap[slot];
  if (mapping) {
    const update: Record<string, string> = { [mapping.field]: publicUrl };
    if (slot === "avatars" && mapping.mediaType) {
      update.avatar_media_type = mapping.mediaType === "gif" ? "gif" : "image";
    }
    if (slot === "banners" && mapping.mediaType) {
      update.banner_media_type =
        mapping.mediaType === "video"
          ? "video"
          : mapping.mediaType === "gif"
            ? "gif"
            : "image";
    }
    if (slot === "backgrounds" && mapping.mediaType) {
      update.background_type =
        mapping.mediaType === "video"
          ? "video"
          : mapping.mediaType === "gif"
            ? "gif"
            : "image";
    }

    await supabase.from("profiles").update(update).eq("user_id", user.id);
  }

  return NextResponse.json({
    url: publicUrl,
    path,
    bucket,
    mediaType: validation.mediaType,
  });
}
