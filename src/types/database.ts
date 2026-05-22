export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
      };
      followers: {
        Row: Follower;
        Insert: FollowerInsert;
        Update: Partial<FollowerInsert>;
      };
      comments: {
        Row: Comment;
        Insert: CommentInsert;
        Update: Partial<CommentInsert>;
      };
      likes: {
        Row: Like;
        Insert: LikeInsert;
        Update: Partial<LikeInsert>;
      };
      themes: {
        Row: Theme;
        Insert: ThemeInsert;
        Update: Partial<ThemeInsert>;
      };
      anime_cards: {
        Row: AnimeCard;
        Insert: AnimeCardInsert;
        Update: Partial<AnimeCardInsert>;
      };
      notifications: {
        Row: Notification;
        Insert: NotificationInsert;
        Update: Partial<NotificationInsert>;
      };
    };
    Views: Record<string, never>;
    Functions: {
      increment_view_count: {
        Args: { profile_uuid: string };
        Returns: void;
      };
    };
    Enums: Record<string, never>;
  };
}

export interface Profile {
  id: string;
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  banner_url: string | null;
  background_url: string | null;
  background_type: "gradient" | "image" | "gif" | "video";
  avatar_media_type: "image" | "gif";
  banner_media_type: "image" | "gif" | "video";
  mood: string | null;
  music_file_url: string | null;
  overlay_blur: number;
  overlay_darkness: number;
  border_accent: string;
  bio: string | null;
  favorite_anime: string | null;
  favorite_waifu: string | null;
  social_links: SocialLinks;
  music_embed_url: string | null;
  theme_id: string;
  theme_custom: ThemeCustom | null;
  decorations: string[];
  vibe_stats: Record<string, number>;
  aesthetic_labels: string[];
  touch_grass_score: number;
  depression_level: number;
  main_character_energy: number;
  view_count: number;
  like_count: number;
  follower_count: number;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export type ProfileInsert = Omit<
  Profile,
  "id" | "view_count" | "like_count" | "follower_count" | "created_at" | "updated_at"
> & { id?: string };

export type ProfileUpdate = Partial<
  Omit<Profile, "id" | "user_id" | "created_at">
>;

export interface SocialLinks {
  twitter?: string;
  discord?: string;
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  twitch?: string;
  website?: string;
}

export interface ThemeCustom {
  primary?: string;
  secondary?: string;
  blur?: number;
  font?: string;
}

export interface Follower {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export type FollowerInsert = Omit<Follower, "id" | "created_at">;

export interface Comment {
  id: string;
  profile_id: string;
  author_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export type CommentInsert = Omit<Comment, "id" | "created_at" | "updated_at">;

export interface Like {
  id: string;
  profile_id: string;
  user_id: string;
  created_at: string;
}

export type LikeInsert = Omit<Like, "id" | "created_at">;

export interface Theme {
  id: string;
  name: string;
  slug: string;
  config: Json;
  is_premium: boolean;
  created_at: string;
}

export type ThemeInsert = Omit<Theme, "created_at">;

export interface AnimeCard {
  id: string;
  profile_id: string;
  card_data: AnimeCardData;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface AnimeCardData {
  anime_taste: string;
  waifu_rank: string;
  vibe_stats: Record<string, number>;
  aesthetic_labels: string[];
  compatibility_score?: number;
  alignment: string;
}

export type AnimeCardInsert = Omit<AnimeCard, "id" | "created_at" | "updated_at">;

export interface Notification {
  id: string;
  user_id: string;
  type: "follow" | "like" | "comment" | "compatibility";
  actor_id: string | null;
  profile_id: string | null;
  message: string;
  read: boolean;
  created_at: string;
}

export type NotificationInsert = Omit<Notification, "id" | "created_at" | "read">;
