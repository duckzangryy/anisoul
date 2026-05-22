-- AniSoul Database Schema
-- Run in Supabase SQL Editor or via CLI: supabase db push

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- PROFILES (extends auth.users)
-- =============================================================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  banner_url TEXT,
  bio TEXT,
  favorite_anime TEXT,
  favorite_waifu TEXT,
  social_links JSONB DEFAULT '{}'::jsonb,
  music_embed_url TEXT,
  theme_id TEXT NOT NULL DEFAULT 'vaporwave',
  theme_custom JSONB,
  decorations TEXT[] DEFAULT ARRAY['✨']::text[],
  vibe_stats JSONB DEFAULT '{}'::jsonb,
  aesthetic_labels TEXT[] DEFAULT ARRAY[]::text[],
  touch_grass_score INT DEFAULT 50 CHECK (touch_grass_score >= 0 AND touch_grass_score <= 100),
  depression_level INT DEFAULT 50 CHECK (depression_level >= 0 AND depression_level <= 100),
  main_character_energy INT DEFAULT 50 CHECK (main_character_energy >= 0 AND main_character_energy <= 100),
  view_count INT DEFAULT 0,
  like_count INT DEFAULT 0,
  follower_count INT DEFAULT 0,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_profiles_username ON public.profiles (username);
CREATE INDEX idx_profiles_user_id ON public.profiles (user_id);
CREATE INDEX idx_profiles_trending ON public.profiles (like_count DESC, view_count DESC) WHERE is_public = true;
CREATE INDEX idx_profiles_created ON public.profiles (created_at DESC) WHERE is_public = true;

-- =============================================================================
-- THEMES (preset catalog)
-- =============================================================================
CREATE TABLE public.themes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_premium BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

INSERT INTO public.themes (id, name, slug, config) VALUES
  ('cyberpunk', 'Cyberpunk', 'cyberpunk', '{"primary":"#00f0ff"}'),
  ('gothic', 'Gothic Anime', 'gothic', '{"primary":"#8b0000"}'),
  ('kawaii', 'Pastel Kawaii', 'kawaii', '{"primary":"#ff9ecd"}'),
  ('lofi', 'Lofi Anime', 'lofi', '{"primary":"#7eb8a4"}'),
  ('vaporwave', 'Vaporwave', 'vaporwave', '{"primary":"#ff71ce"}');

-- =============================================================================
-- FOLLOWERS
-- =============================================================================
CREATE TABLE public.followers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  follower_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (follower_id, following_id)
);

CREATE INDEX idx_followers_follower ON public.followers (follower_id);
CREATE INDEX idx_followers_following ON public.followers (following_id);

-- =============================================================================
-- LIKES
-- =============================================================================
CREATE TABLE public.likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (profile_id, user_id)
);

CREATE INDEX idx_likes_profile ON public.likes (profile_id);

-- =============================================================================
-- COMMENTS
-- =============================================================================
CREATE TABLE public.comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(content) <= 500),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_comments_profile ON public.comments (profile_id, created_at DESC);

-- =============================================================================
-- ANIME CARDS (exported persona snapshots)
-- =============================================================================
CREATE TABLE public.anime_cards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  card_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_anime_cards_profile ON public.anime_cards (profile_id);

-- =============================================================================
-- NOTIFICATIONS
-- =============================================================================
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('follow', 'like', 'comment', 'compatibility')),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_notifications_user ON public.notifications (user_id, read, created_at DESC);

-- =============================================================================
-- FUNCTIONS & TRIGGERS
-- =============================================================================

-- Increment view count
CREATE OR REPLACE FUNCTION public.increment_view_count(profile_uuid UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.profiles SET view_count = view_count + 1 WHERE id = profile_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update like_count on likes change
CREATE OR REPLACE FUNCTION public.handle_like_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.profiles SET like_count = like_count + 1 WHERE id = NEW.profile_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.profiles SET like_count = GREATEST(0, like_count - 1) WHERE id = OLD.profile_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_like_change
  AFTER INSERT OR DELETE ON public.likes
  FOR EACH ROW EXECUTE FUNCTION public.handle_like_count();

-- Update follower_count
CREATE OR REPLACE FUNCTION public.handle_follower_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.profiles SET follower_count = follower_count + 1 WHERE id = NEW.following_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.profiles SET follower_count = GREATEST(0, follower_count - 1) WHERE id = OLD.following_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_follow_change
  AFTER INSERT OR DELETE ON public.followers
  FOR EACH ROW EXECUTE FUNCTION public.handle_follower_count();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Notification on follow
CREATE OR REPLACE FUNCTION public.notify_on_follow()
RETURNS TRIGGER AS $$
DECLARE
  profile_owner UUID;
  actor_username TEXT;
BEGIN
  SELECT user_id INTO profile_owner FROM public.profiles WHERE id = NEW.following_id;
  SELECT username INTO actor_username FROM public.profiles WHERE user_id = NEW.follower_id LIMIT 1;
  IF profile_owner IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, actor_id, profile_id, message)
    VALUES (profile_owner, 'follow', NEW.follower_id, NEW.following_id,
      COALESCE(actor_username, 'Someone') || ' followed you');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_follow_notify
  AFTER INSERT ON public.followers
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_follow();

-- =============================================================================
-- ROW LEVEL SECURITY
-- =============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.followers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anime_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.themes ENABLE ROW LEVEL SECURITY;

-- Profiles: public read, owner write
CREATE POLICY "Public profiles are viewable" ON public.profiles
  FOR SELECT USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- Followers
CREATE POLICY "Followers viewable by authenticated" ON public.followers
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can follow" ON public.followers
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow" ON public.followers
  FOR DELETE TO authenticated USING (auth.uid() = follower_id);

-- Likes
CREATE POLICY "Likes viewable" ON public.likes FOR SELECT USING (true);
CREATE POLICY "Users can like" ON public.likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can unlike" ON public.likes FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Comments
CREATE POLICY "Comments viewable on public profiles" ON public.comments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND (p.is_public OR p.user_id = auth.uid()))
  );
CREATE POLICY "Authenticated users can comment" ON public.comments
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Authors can delete comments" ON public.comments
  FOR DELETE TO authenticated USING (auth.uid() = author_id);

-- Anime cards
CREATE POLICY "Cards viewable for public profiles" ON public.anime_cards
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.is_public)
  );
CREATE POLICY "Owners manage cards" ON public.anime_cards
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = auth.uid()));

-- Notifications
CREATE POLICY "Users see own notifications" ON public.notifications
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users update own notifications" ON public.notifications
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Themes: public read
CREATE POLICY "Themes are public" ON public.themes FOR SELECT USING (true);

-- =============================================================================
-- STORAGE BUCKETS (run separately in dashboard or via API)
-- avatars/, banners/ — public read, authenticated upload to own folder
-- =============================================================================
