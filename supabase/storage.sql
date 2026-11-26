-- YouTube Connect - Supabase Storage Configuration
-- Version: 1.0.0
-- Run this in Supabase SQL Editor after creating the project

-- ============================================
-- Create Storage Buckets
-- ============================================

-- Channel images bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'channel-images',
    'channel-images',
    true,
    5242880, -- 5MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Site assets bucket (logos, og-images, etc.)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'site-assets',
    'site-assets',
    true,
    10485760, -- 10MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
) ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ============================================
-- Storage Policies
-- ============================================

-- Channel Images Policies
-- Public read access for all channel images
CREATE POLICY "Public read channel images" ON storage.objects
    FOR SELECT USING (bucket_id = 'channel-images');

-- Anyone can upload channel images (for submissions)
CREATE POLICY "Anyone can upload channel images" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'channel-images');

-- Only service role can update/delete channel images
CREATE POLICY "Admin manage channel images" ON storage.objects
    FOR ALL USING (bucket_id = 'channel-images' AND auth.role() = 'service_role');

-- Site Assets Policies
-- Public read access for site assets
CREATE POLICY "Public read site assets" ON storage.objects
    FOR SELECT USING (bucket_id = 'site-assets');

-- Only service role can manage site assets
CREATE POLICY "Admin manage site assets" ON storage.objects
    FOR ALL USING (bucket_id = 'site-assets' AND auth.role() = 'service_role');

-- ============================================
-- Verify Buckets
-- ============================================
SELECT id, name, public, file_size_limit, allowed_mime_types
FROM storage.buckets
WHERE id IN ('channel-images', 'site-assets');