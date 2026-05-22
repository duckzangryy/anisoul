import { z } from "zod";

export const usernameSchema = z
  .string()
  .min(3, "Username must be at least 3 characters")
  .max(24, "Username must be at most 24 characters")
  .regex(/^[a-z0-9_]+$/, "Only lowercase letters, numbers, and underscores");

export const profileSchema = z.object({
  username: usernameSchema,
  display_name: z.string().max(50).optional().nullable(),
  bio: z.string().max(500).optional().nullable(),
  favorite_anime: z.string().max(100).optional().nullable(),
  favorite_waifu: z.string().max(100).optional().nullable(),
  mood: z.string().max(80).optional().nullable(),
  music_embed_url: z.string().url().optional().nullable().or(z.literal("")),
  theme_id: z.enum(["cyberpunk", "gothic", "kawaii", "lofi", "vaporwave"]),
  social_links: z
    .object({
      twitter: z.string().max(100).optional(),
      discord: z.string().max(100).optional(),
      instagram: z.string().max(100).optional(),
      tiktok: z.string().max(100).optional(),
      youtube: z.string().max(200).optional(),
      twitch: z.string().max(100).optional(),
      website: z.string().url().optional().or(z.literal("")),
    })
    .optional(),
  decorations: z.array(z.string()).max(10).optional(),
});

export const commentSchema = z.object({
  content: z.string().min(1).max(500),
  profile_id: z.string().uuid(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
