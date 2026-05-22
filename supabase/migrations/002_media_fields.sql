-- Media & identity enhancements
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS background_url TEXT,
  ADD COLUMN IF NOT EXISTS background_type TEXT DEFAULT 'gradient'
    CHECK (background_type IN ('gradient', 'image', 'gif', 'video')),
  ADD COLUMN IF NOT EXISTS avatar_media_type TEXT DEFAULT 'image'
    CHECK (avatar_media_type IN ('image', 'gif')),
  ADD COLUMN IF NOT EXISTS banner_media_type TEXT DEFAULT 'image'
    CHECK (banner_media_type IN ('image', 'gif', 'video')),
  ADD COLUMN IF NOT EXISTS mood TEXT,
  ADD COLUMN IF NOT EXISTS music_file_url TEXT,
  ADD COLUMN IF NOT EXISTS overlay_blur INT DEFAULT 8 CHECK (overlay_blur >= 0 AND overlay_blur <= 40),
  ADD COLUMN IF NOT EXISTS overlay_darkness NUMERIC(3,2) DEFAULT 0.45 CHECK (overlay_darkness >= 0 AND overlay_darkness <= 1),
  ADD COLUMN IF NOT EXISTS border_accent TEXT DEFAULT 'neon';

COMMENT ON COLUMN public.profiles.background_url IS 'Full-page profile background (image/gif/video URL)';
COMMENT ON COLUMN public.profiles.music_file_url IS 'Direct MP3/audio URL from storage';
