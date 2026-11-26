-- YouTube Connect - Categories Seed Data
-- Version: 1.0.0

INSERT INTO public.categories (name_ar, name_en, slug, description_ar, description_en, icon, display_order, is_active) VALUES
('تعليم', 'Education', 'education', 'قنوات تعليمية ودورات تدريبية', 'Educational channels and training courses', 'graduation-cap', 1, true),
('ترفيه', 'Entertainment', 'entertainment', 'قنوات ترفيهية ومقاطع مضحكة', 'Entertainment and funny videos', 'film', 2, true),
('ألعاب', 'Gaming', 'gaming', 'قنوات الألعاب والمراجعات', 'Gaming channels and reviews', 'gamepad-2', 3, true),
('طبخ', 'Cooking', 'cooking', 'قنوات الطبخ والوصفات', 'Cooking channels and recipes', 'chef-hat', 4, true),
('رياضة', 'Sports', 'sports', 'قنوات الرياضة واللياقة', 'Sports and fitness channels', 'dumbbell', 5, true),
('تقنية', 'Technology', 'technology', 'قنوات التقنية والبرمجة', 'Technology and programming channels', 'cpu', 6, true),
('أخبار', 'News', 'news', 'قنوات الأخبار والتحليلات', 'News and analysis channels', 'newspaper', 7, true),
('سفر', 'Travel', 'travel', 'قنوات السفر والسياحة', 'Travel and tourism channels', 'plane', 8, true),
('بودكاست', 'Podcast', 'podcast', 'قنوات البودكاست والمقابلات', 'Podcast and interview channels', 'mic', 9, true),
('موسيقى', 'Music', 'music', 'قنوات الموسيقى والأغاني', 'Music and songs channels', 'music', 10, true),
('تعليم لغات', 'Language Learning', 'language-learning', 'قنوات تعلم اللغات', 'Language learning channels', 'languages', 11, true),
('اقتصاد وأعمال', 'Business & Economy', 'business-economy', 'قنوات الاقتصاد والأعمال وريادة الأعمال', 'Business, economy and entrepreneurship', 'briefcase', 12, true),
('محتوى ديني', 'Religious Content', 'religious', 'قنوات المحتوى الديني', 'Religious content channels', 'book-open', 13, true),
('أخرى', 'Other', 'other', 'تصنيفات أخرى', 'Other categories', 'more-horizontal', 14, true);

-- Verify insertion
SELECT name_ar, name_en, slug, display_order FROM public.categories ORDER BY display_order;