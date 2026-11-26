-- YouTube Connect - Initial Database Schema
-- Version: 1.0.0
-- Description: Creates all core tables with proper indexes, constraints, and RLS policies

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- Categories Table
-- ============================================
CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_ar VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description_ar TEXT,
    description_en TEXT,
    icon VARCHAR(50), -- Lucide icon name
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for categories
CREATE INDEX idx_categories_slug ON public.categories(slug);
CREATE INDEX idx_categories_active_order ON public.categories(is_active, display_order);

-- ============================================
-- Channels Table
-- ============================================
CREATE TABLE public.channels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_name VARCHAR(200) NOT NULL,
    channel_url VARCHAR(500) NOT NULL UNIQUE,
    channel_id VARCHAR(100), -- YouTube channel ID (UC...)
    custom_url VARCHAR(100), -- @customurl
    description TEXT NOT NULL,
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    image_url TEXT,
    image_path TEXT, -- Supabase storage path
    owner_name VARCHAR(200) NOT NULL,
    country VARCHAR(2) NOT NULL, -- ISO 3166-1 alpha-2
    language VARCHAR(10) NOT NULL, -- ISO 639-1 + region (e.g., ar-SA, en-US)
    email VARCHAR(320),
    whatsapp VARCHAR(50),
    facebook_url VARCHAR(500),
    instagram_url VARCHAR(500),
    twitter_url VARCHAR(500),
    tiktok_url VARCHAR(500),
    website_url VARCHAR(500),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
    is_featured BOOLEAN DEFAULT false,
    rejection_reason TEXT,
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID, -- Admin user ID (future use)
    view_count BIGINT DEFAULT 0,
    click_count BIGINT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for channels
CREATE INDEX idx_channels_status ON public.channels(status);
CREATE INDEX idx_channels_category ON public.channels(category_id);
CREATE INDEX idx_channels_country ON public.channels(country);
CREATE INDEX idx_channels_language ON public.channels(language);
CREATE INDEX idx_channels_featured ON public.channels(is_featured) WHERE is_featured = true;
CREATE INDEX idx_channels_created_at ON public.channels(created_at DESC);
CREATE INDEX idx_channels_channel_name_search ON public.channels USING gin(to_tsvector('arabic', channel_name) || to_tsvector('english', channel_name));
CREATE INDEX idx_channels_description_search ON public.channels USING gin(to_tsvector('arabic', description) || to_tsvector('english', description));
CREATE INDEX idx_channels_owner_name ON public.channels(owner_name);
CREATE INDEX idx_channels_composite_status_featured ON public.channels(status, is_featured, created_at DESC);

-- Partial index for approved channels only (most common query)
CREATE INDEX idx_channels_approved ON public.channels(created_at DESC) WHERE status = 'approved';

-- ============================================
-- Reports Table
-- ============================================
CREATE TABLE public.reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_id UUID NOT NULL REFERENCES public.channels(id) ON DELETE CASCADE,
    reporter_ip INET,
    reporter_user_agent TEXT,
    reason VARCHAR(50) NOT NULL CHECK (reason IN (
        'spam', 'scam', 'inappropriate', 'copyright', 'misleading',
        'offensive', 'fake', 'other'
    )),
    message TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
    admin_notes TEXT,
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for reports
CREATE INDEX idx_reports_channel ON public.reports(channel_id);
CREATE INDEX idx_reports_status ON public.reports(status);
CREATE INDEX idx_reports_created_at ON public.reports(created_at DESC);

-- ============================================
-- Site Settings Table
-- ============================================
CREATE TABLE public.site_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value JSONB NOT NULL,
    setting_type VARCHAR(20) NOT NULL DEFAULT 'json' CHECK (setting_type IN ('string', 'number', 'boolean', 'json', 'html')),
    description_ar TEXT,
    description_en TEXT,
    is_public BOOLEAN DEFAULT false, -- Whether exposed to frontend
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for site_settings
CREATE INDEX idx_site_settings_key ON public.site_settings(setting_key);
CREATE INDEX idx_site_settings_public ON public.site_settings(is_public) WHERE is_public = true;

-- ============================================
-- FAQ Table
-- ============================================
CREATE TABLE public.faq (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_ar TEXT NOT NULL,
    answer_ar TEXT NOT NULL,
    question_en TEXT NOT NULL,
    answer_en TEXT NOT NULL,
    category VARCHAR(50), -- Group FAQs (e.g., 'general', 'submission', 'moderation')
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for FAQ
CREATE INDEX idx_faq_active_order ON public.faq(is_active, display_order);
CREATE INDEX idx_faq_category ON public.faq(category);

-- ============================================
-- Admin Users Table (for future use)
-- ============================================
CREATE TABLE public.admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(320) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(200),
    role VARCHAR(20) NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'moderator')),
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Audit Log Table
-- ============================================
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_user_id UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL, -- 'channel', 'category', 'setting', 'report', 'faq'
    entity_id UUID,
    old_data JSONB,
    new_data JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_admin ON public.audit_logs(admin_user_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- ============================================
-- Updated At Trigger Function
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply updated_at triggers
CREATE TRIGGER trigger_categories_updated_at
    BEFORE UPDATE ON public.categories
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_channels_updated_at
    BEFORE UPDATE ON public.channels
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_reports_updated_at
    BEFORE UPDATE ON public.reports
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_site_settings_updated_at
    BEFORE UPDATE ON public.site_settings
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_faq_updated_at
    BEFORE UPDATE ON public.faq
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_admin_users_updated_at
    BEFORE UPDATE ON public.admin_users
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================
-- Row Level Security (RLS) Policies
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faq ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Categories: Public read for active categories
CREATE POLICY "Public can view active categories" ON public.categories
    FOR SELECT USING (is_active = true);

-- Categories: Admin full access (will be handled by service role)
CREATE POLICY "Admin full access categories" ON public.categories
    FOR ALL USING (auth.role() = 'service_role');

-- Channels: Public read for approved channels only
CREATE POLICY "Public can view approved channels" ON public.channels
    FOR SELECT USING (status = 'approved');

-- Channels: Anyone can insert (submit channel)
CREATE POLICY "Anyone can submit channel" ON public.channels
    FOR INSERT WITH CHECK (true);

-- Channels: Admin full access
CREATE POLICY "Admin full access channels" ON public.channels
    FOR ALL USING (auth.role() = 'service_role');

-- Reports: Anyone can insert (submit report)
CREATE POLICY "Anyone can submit report" ON public.reports
    FOR INSERT WITH CHECK (true);

-- Reports: Admin full access
CREATE POLICY "Admin full access reports" ON public.reports
    FOR ALL USING (auth.role() = 'service_role');

-- Site Settings: Public read for public settings only
CREATE POLICY "Public can view public settings" ON public.site_settings
    FOR SELECT USING (is_public = true);

-- Site Settings: Admin full access
CREATE POLICY "Admin full access settings" ON public.site_settings
    FOR ALL USING (auth.role() = 'service_role');

-- FAQ: Public read for active FAQs
CREATE POLICY "Public can view active FAQ" ON public.faq
    FOR SELECT USING (is_active = true);

-- FAQ: Admin full access
CREATE POLICY "Admin full access FAQ" ON public.faq
    FOR ALL USING (auth.role() = 'service_role');

-- Admin Users: Only service role
CREATE POLICY "Admin users service role only" ON public.admin_users
    FOR ALL USING (auth.role() = 'service_role');

-- Audit Logs: Only service role
CREATE POLICY "Audit logs service role only" ON public.audit_logs
    FOR ALL USING (auth.role() = 'service_role');

-- ============================================
-- Helper Functions
-- ============================================

-- Function to get approved channels count
CREATE OR REPLACE FUNCTION public.get_approved_channels_count()
RETURNS BIGINT AS $$
DECLARE
    count BIGINT;
BEGIN
    SELECT COUNT(*) INTO count FROM public.channels WHERE status = 'approved';
    RETURN count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get pending channels count
CREATE OR REPLACE FUNCTION public.get_pending_channels_count()
RETURNS BIGINT AS $$
DECLARE
    count BIGINT;
BEGIN
    SELECT COUNT(*) INTO count FROM public.channels WHERE status = 'pending';
    RETURN count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get featured channels
CREATE OR REPLACE FUNCTION public.get_featured_channels(limit_count INT DEFAULT 6)
RETURNS SETOF public.channels AS $$
BEGIN
    RETURN QUERY
    SELECT * FROM public.channels
    WHERE status = 'approved' AND is_featured = true
    ORDER BY created_at DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to search channels
CREATE OR REPLACE FUNCTION public.search_channels(
    search_query TEXT DEFAULT NULL,
    category_slug TEXT DEFAULT NULL,
    country_code TEXT DEFAULT NULL,
    language_code TEXT DEFAULT NULL,
    sort_by TEXT DEFAULT 'newest', -- 'newest', 'oldest', 'az', 'za', 'featured'
    page INT DEFAULT 1,
    per_page INT DEFAULT 12
)
RETURNS TABLE (
    id UUID,
    channel_name VARCHAR(200),
    channel_url VARCHAR(500),
    channel_id VARCHAR(100),
    custom_url VARCHAR(100),
    description TEXT,
    category_id UUID,
    image_url TEXT,
    owner_name VARCHAR(200),
    country VARCHAR(2),
    language VARCHAR(10),
    is_featured BOOLEAN,
    created_at TIMESTAMPTZ,
    category_name_ar VARCHAR(100),
    category_name_en VARCHAR(100),
    category_slug VARCHAR(100),
    total_count BIGINT
) AS $$
DECLARE
    offset_val INT;
    base_query TEXT;
    where_conditions TEXT[] := ARRAY['c.status = \'approved\''];
    order_clause TEXT;
BEGIN
    offset_val := (page - 1) * per_page;

    -- Build WHERE conditions
    IF search_query IS NOT NULL AND search_query != '' THEN
        where_conditions := where_conditions || '(
            c.channel_name ILIKE \'%' || search_query || '%\' OR
            c.description ILIKE \'%' || search_query || '%\' OR
            c.owner_name ILIKE \'%' || search_query || '%\'
        )';
    END IF;

    IF category_slug IS NOT NULL AND category_slug != '' THEN
        where_conditions := where_conditions || 'cat.slug = \'' || category_slug || '\'';
    END IF;

    IF country_code IS NOT NULL AND country_code != '' THEN
        where_conditions := where_conditions || 'c.country = \'' || country_code || '\'';
    END IF;

    IF language_code IS NOT NULL AND language_code != '' THEN
        where_conditions := where_conditions || 'c.language = \'' || language_code || '\'';
    END IF;

    -- Build ORDER BY
    CASE sort_by
        WHEN 'oldest' THEN order_clause := 'c.created_at ASC';
        WHEN 'az' THEN order_clause := 'c.channel_name ASC';
        WHEN 'za' THEN order_clause := 'c.channel_name DESC';
        WHEN 'featured' THEN order_clause := 'c.is_featured DESC, c.created_at DESC';
        ELSE order_clause := 'c.created_at DESC'; -- newest
    END CASE;

    base_query := '
        SELECT
            c.*,
            cat.name_ar as category_name_ar,
            cat.name_en as category_name_en,
            cat.slug as category_slug,
            COUNT(*) OVER() as total_count
        FROM public.channels c
        LEFT JOIN public.categories cat ON c.category_id = cat.id
        WHERE ' || array_to_string(where_conditions, ' AND ') || '
        ORDER BY ' || order_clause || '
        LIMIT ' || per_page || ' OFFSET ' || offset_val;

    RETURN QUERY EXECUTE base_query;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to increment view count
CREATE OR REPLACE FUNCTION public.increment_channel_view(channel_uuid UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.channels
    SET view_count = view_count + 1
    WHERE id = channel_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to increment click count
CREATE OR REPLACE FUNCTION public.increment_channel_click(channel_uuid UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.channels
    SET click_count = click_count + 1
    WHERE id = channel_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get similar channels
CREATE OR REPLACE FUNCTION public.get_similar_channels(
    channel_uuid UUID,
    limit_count INT DEFAULT 4
)
RETURNS SETOF public.channels AS $$
DECLARE
    chan_category_id UUID;
BEGIN
    SELECT category_id INTO chan_category_id FROM public.channels WHERE id = channel_uuid;

    RETURN QUERY
    SELECT * FROM public.channels
    WHERE status = 'approved'
    AND id != channel_uuid
    AND category_id = chan_category_id
    ORDER BY is_featured DESC, created_at DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- Grants
-- ============================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT SELECT ON public.channels TO anon, authenticated;
GRANT INSERT ON public.channels TO anon, authenticated;
GRANT INSERT ON public.reports TO anon, authenticated;
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT SELECT ON public.faq TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_approved_channels_count TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_pending_channels_count TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_featured_channels TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_channels TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_channel_view TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_channel_click TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_similar_channels TO anon, authenticated;