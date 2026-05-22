import { SLOT_RULES, type MediaSlot, MAX_UPLOAD_BYTES } from "./constants";

export interface ValidationResult {
  valid: boolean;
  error?: string;
  mediaType?: "image" | "gif" | "video" | "audio";
}

const DANGEROUS_EXTENSIONS = [
  ".exe",
  ".sh",
  ".bat",
  ".cmd",
  ".php",
  ".html",
  ".htm",
  ".js",
  ".svg",
];

export function validateMediaFile(
  file: File,
  slot: MediaSlot
): ValidationResult {
  const rules = SLOT_RULES[slot];
  const name = file.name.toLowerCase();

  for (const ext of DANGEROUS_EXTENSIONS) {
    if (name.endsWith(ext)) {
      return { valid: false, error: "File type not allowed" };
    }
  }

  if (file.size > rules.maxBytes || file.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: `File too large. Max ${Math.round(rules.maxBytes / 1024 / 1024)}MB`,
    };
  }

  if (!rules.mimes.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid format. Allowed: ${rules.mimes.join(", ")}`,
    };
  }

  let mediaType: ValidationResult["mediaType"] = "image";
  if (file.type === "image/gif") mediaType = "gif";
  else if (file.type.startsWith("video/")) mediaType = "video";
  else if (file.type.startsWith("audio/")) mediaType = "audio";

  return { valid: true, mediaType };
}

export async function validateImageDimensions(
  file: File,
  maxWidth: number,
  maxHeight: number
): Promise<ValidationResult> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") {
    return { valid: true };
  }

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      if (img.width > maxWidth || img.height > maxHeight) {
        resolve({
          valid: false,
          error: `Image max ${maxWidth}×${maxHeight}px (yours: ${img.width}×${img.height})`,
        });
      } else {
        resolve({ valid: true });
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ valid: false, error: "Could not read image" });
    };
    img.src = url;
  });
}
