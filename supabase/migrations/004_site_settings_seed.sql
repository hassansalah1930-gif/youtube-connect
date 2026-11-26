-- YouTube Connect - Site Settings Seed Data
-- Version: 1.0.0

INSERT INTO public.site_settings (setting_key, setting_value, setting_type, description_ar, description_en, is_public) VALUES
-- Hero Section
('hero_title_ar', '"اكتشف قنوات يوتيوب جديدة وعرّف العالم بقناتك"', 'string', 'العنوان الرئيسي في قسم الهيرو', 'Main hero section title', true),
('hero_title_en', '"Discover New YouTube Channels & Showcase Yours to the World"', 'string', 'Main hero section title (English)', 'Main hero section title (English)', true),
('hero_subtitle_ar', '"منصة مجانية تجمع صناع المحتوى وتساعدك على اكتشاف القنوات الجديدة والوصول إلى جمهور مهتم بمحتواك."', 'string', 'الوصف الفرعي في قسم الهيرو', 'Hero section subtitle', true),
('hero_subtitle_en', '"A free platform bringing content creators together to help you discover new channels and reach an audience interested in your content."', 'string', 'Hero section subtitle (English)', 'Hero section subtitle (English)', true),

-- Stats Section
('stats_total_channels', '0', 'number', 'إجمالي القنوات المنشورة', 'Total published channels', true),
('stats_total_categories', '14', 'number', 'عدد التصنيفات', 'Total categories', true),
('stats_total_countries', '0', 'number', 'عدد الدول الممثلة', 'Total represented countries', true),
('stats_new_this_month', '0', 'number', 'قنوات جديدة هذا الشهر', 'New channels this month', true),

-- How It Works Section
('how_it_works_steps', '[
  {"step": 1, "title_ar": "أضف قناتك", "title_en": "Add Your Channel", "desc_ar": "املأ النموذج البسيط ببيانات قناتك", "desc_en": "Fill the simple form with your channel data", "icon": "plus-circle"},
  {"step": 2, "title_ar": "المراجعة", "title_en": "Review", "desc_ar": "فريقنا يراجع القناة للتأكد من جودتها", "desc_en": "Our team reviews the channel for quality", "icon": "check-circle"},
  {"step": 3, "title_ar": "الظهور", "title_en": "Get Discovered", "desc_ar": "تظهر قناتك في الدليل ويزورها المهتمون", "desc_en": "Your channel appears in the directory for discovery", "icon": "eye"}
]', 'json', 'خطوات كيفية عمل المنصة', 'How it works steps', true),

-- Featured Section
('featured_section_title_ar', '"قنوات مميزة"', 'string', 'عنوان قسم القنوات المميزة', 'Featured channels section title', true),
('featured_section_title_en', '"Featured Channels"', 'string', 'Featured channels section title (English)', 'Featured channels section title (English)', true),
('featured_section_subtitle_ar', '"قنوات مختارة بعناية لتنوع محتواها وجودته"', 'string', 'وصف قسم القنوات المميزة', 'Featured channels section subtitle', true),
('featured_section_subtitle_en', '"Carefully selected channels for content diversity and quality"', 'string', 'Featured channels section subtitle (English)', 'Featured channels section subtitle (English)', true),

-- Latest Channels Section
('latest_section_title_ar', '"أحدث القنوات"', 'string', 'عنوان قسم أحدث القنوات', 'Latest channels section title', true),
('latest_section_title_en', '"Latest Channels"', 'string', 'Latest channels section title (English)', 'Latest channels section title (English)', true),
('latest_section_subtitle_ar', '"اكتشف أحدث القنوات المضافة إلى منصتنا"', 'string', 'وصف قسم أحدث القنوات', 'Latest channels section subtitle', true),
('latest_section_subtitle_en', '"Discover the latest channels added to our platform"', 'string', 'Latest channels section subtitle (English)', 'Latest channels section subtitle (English)', true),

-- CTA Section
('cta_title_ar', '"هل لديك قناة يوتيوب؟"', 'string', 'عنوان قسم الدعوة للعمل', 'Call to action section title', true),
('cta_title_en', '"Got a YouTube Channel?"', 'string', 'CTA section title (English)', 'CTA section title (English)', true),
('cta_subtitle_ar', '"انضم لآلاف صناع المحتوى وابدأ بالوصول لجمهور جديد اليوم"', 'string', 'وصف قسم الدعوة للعمل', 'CTA section subtitle', true),
('cta_subtitle_en', '"Join thousands of creators and start reaching new audiences today"', 'string', 'CTA section subtitle (English)', 'CTA section subtitle (English)', true),
('cta_button_text_ar', '"أضف قناتك مجانًا"', 'string', 'نص زر الدعوة للعمل', 'CTA button text', true),
('cta_button_text_en', '"Add Your Channel Free"', 'string', 'CTA button text (English)', 'CTA button text (English)', true),

-- Footer
('footer_description_ar', '"منصة مجانية تجمع صناع محتوى يوتيوب وتساعد الجمهور على اكتشاف قنوات جديدة ومتنوعة."', 'string', 'وصف الموقع في الفوتر', 'Footer site description', true),
('footer_description_en', '"A free platform bringing YouTube creators together to help audiences discover new and diverse channels."', 'string', 'Footer site description (English)', 'Footer site description (English)', true),
('contact_email', '"hello@youtubeconnect.com"', 'string', 'بريد التواصل', 'Contact email', true),
('contact_address_ar', '"القاهرة، مصر"', 'string', 'العنوان', 'Address', true),
('contact_address_en', '"Cairo, Egypt"', 'string', 'Address (English)', 'Address (English)', true),
('social_facebook', '"https://facebook.com/youtubeconnect"', 'string', 'رابط فيسبوك', 'Facebook URL', true),
('social_twitter', '"https://twitter.com/youtubeconnect"', 'string', 'رابط تويتر', 'Twitter URL', true),
('social_instagram', '"https://instagram.com/youtubeconnect"', 'string', 'رابط انستجرام', 'Instagram URL', true),
('social_linkedin', '"https://linkedin.com/company/youtubeconnect"', 'string', 'رابط لينكدإن', 'LinkedIn URL', true),
('social_youtube', '"https://youtube.com/@youtubeconnect"', 'string', 'رابط يوتيوب', 'YouTube URL', true),

-- SEO
('seo_site_name', '"YouTube Connect"', 'string', 'اسم الموقع للـ SEO', 'Site name for SEO', true),
('seo_default_title_ar', '"YouTube Connect - اكتشف قنوات يوتيوب جديدة"', 'string', 'العنوان الافتراضي للصفحات', 'Default page title', true),
('seo_default_title_en', '"YouTube Connect - Discover New YouTube Channels"', 'string', 'Default page title (English)', 'Default page title (English)', true),
('seo_default_description_ar', '"منصة مجانية لاكتشاف قنوات يوتيوب جديدة وعرض قناتك لجمهور مهتم. تصفح آلاف القنوات في مكان واحد."', 'string', 'الوصف الافتراضي للـ SEO', 'Default SEO description', true),
('seo_default_description_en', '"Free platform to discover new YouTube channels and showcase yours to interested audiences. Browse thousands of channels in one place."', 'string', 'Default SEO description (English)', 'Default SEO description (English)', true),
('seo_keywords_ar', '"يوتيوب, قنوات, صناع محتوى, اكتشاف, يوتيوب كونكت, YouTube Connect"', 'string', 'كلمات مفتاحية للـ SEO', 'SEO keywords', true),
('seo_keywords_en', '"youtube, channels, creators, discover, youtube connect"', 'string', 'SEO keywords (English)', 'SEO keywords (English)', true),
('seo_og_image', '"https://your-project.supabase.co/storage/v1/object/public/images/og-image.png"', 'string', 'صورة Open Graph', 'Open Graph image', true),

-- Features
('enable_captcha', 'false', 'boolean', 'تفعيل الكابتشا', 'Enable CAPTCHA', false),
('enable_rate_limiting', 'true', 'boolean', 'تفعيل الحد من المعدل', 'Enable rate limiting', false),
('max_channels_per_ip_per_day', '5', 'number', 'الحد الأقصى للقنوات لكل IP يومياً', 'Max channels per IP per day', false),
('auto_approve_channels', 'false', 'boolean', 'الموافقة التلقائية على القنوات', 'Auto approve channels', false),
('require_email_verification', 'false', 'boolean', 'اشتراط التحقق من البريد', 'Require email verification', false),

-- Pagination
('channels_per_page', '12', 'number', 'عدد القنوات في الصفحة', 'Channels per page', false),
('admin_channels_per_page', '20', 'number', 'عدد القنوات في صفحة الإدارة', 'Admin channels per page', false),

-- Maintenance
('maintenance_mode', 'false', 'boolean', 'وضع الصيانة', 'Maintenance mode', false),
('maintenance_message_ar', '"المنصة تحت الصيانة، نعود قريباً"', 'string', 'رسالة الصيانة', 'Maintenance message', true),
('maintenance_message_en', '"Platform under maintenance, back soon"', 'string', 'Maintenance message (English)', 'Maintenance message (English)', true);

-- Verify insertion
SELECT setting_key, setting_value, setting_type, is_public FROM public.site_settings ORDER BY setting_key;