-- Storage buckets for profile media
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', true, 8388608, ARRAY['image/png','image/jpeg','image/webp','image/gif']),
  ('banners', 'banners', true, 52428800, ARRAY['image/png','image/jpeg','image/webp','image/gif','video/mp4','video/webm']),
  ('backgrounds', 'backgrounds', true, 52428800, ARRAY['image/png','image/jpeg','image/webp','image/gif','video/mp4','video/webm']),
  ('music', 'music', true, 15728640, ARRAY['audio/mpeg','audio/mp3'])
ON CONFLICT (id) DO NOTHING;

-- Authenticated users upload to own folder
CREATE POLICY "Users upload own avatars"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users upload own banners"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'banners' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users upload own backgrounds"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'backgrounds' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users upload own music"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'music' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Public read avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Public read banners" ON storage.objects FOR SELECT USING (bucket_id = 'banners');
CREATE POLICY "Public read backgrounds" ON storage.objects FOR SELECT USING (bucket_id = 'backgrounds');
CREATE POLICY "Public read music" ON storage.objects FOR SELECT USING (bucket_id = 'music');

CREATE POLICY "Users update own avatars"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users delete own avatars"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
