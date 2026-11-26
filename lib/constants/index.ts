// YouTube Connect - Constants

// ============================================
// Countries (ISO 3166-1 alpha-2)
// ============================================

export interface Country {
  code: string;
  name_ar: string;
  name_en: string;
  flag: string;
}

export const COUNTRIES: Country[] = [
  { code: 'SA', name_ar: 'السعودية', name_en: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'EG', name_ar: 'مصر', name_en: 'Egypt', flag: '🇪🇬' },
  { code: 'AE', name_ar: 'الإمارات', name_en: 'UAE', flag: '🇦🇪' },
  { code: 'KW', name_ar: 'الكويت', name_en: 'Kuwait', flag: '🇰🇼' },
  { code: 'QA', name_ar: 'قطر', name_en: 'Qatar', flag: '🇶🇦' },
  { code: 'BH', name_ar: 'البحرين', name_en: 'Bahrain', flag: '🇧🇭' },
  { code: 'OM', name_ar: 'عُمان', name_en: 'Oman', flag: '🇴🇲' },
  { code: 'JO', name_ar: 'الأردن', name_en: 'Jordan', flag: '🇯🇴' },
  { code: 'LB', name_ar: 'لبنان', name_en: 'Lebanon', flag: '🇱🇧' },
  { code: 'PS', name_ar: 'فلسطين', name_en: 'Palestine', flag: '🇵🇸' },
  { code: 'SY', name_ar: 'سوريا', name_en: 'Syria', flag: '🇸🇾' },
  { code: 'IQ', name_ar: 'العراق', name_en: 'Iraq', flag: '🇮🇶' },
  { code: 'YE', name_ar: 'اليمن', name_en: 'Yemen', flag: '🇾🇪' },
  { code: 'MA', name_ar: 'المغرب', name_en: 'Morocco', flag: '🇲🇦' },
  { code: 'DZ', name_ar: 'الجزائر', name_en: 'Algeria', flag: '🇩🇿' },
  { code: 'TN', name_ar: 'تونس', name_en: 'Tunisia', flag: '🇹🇳' },
  { code: 'LY', name_ar: 'ليبيا', name_en: 'Libya', flag: '🇱🇾' },
  { code: 'SD', name_ar: 'السودان', name_en: 'Sudan', flag: '🇸🇩' },
  { code: 'US', name_ar: 'الولايات المتحدة', name_en: 'United States', flag: '🇺🇸' },
  { code: 'GB', name_ar: 'المملكة المتحدة', name_en: 'United Kingdom', flag: '🇬🇧' },
  { code: 'CA', name_ar: 'كندا', name_en: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name_ar: 'أستراليا', name_en: 'Australia', flag: '🇦🇺' },
  { code: 'DE', name_ar: 'ألمانيا', name_en: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name_ar: 'فرنسا', name_en: 'France', flag: '🇫🇷' },
  { code: 'TR', name_ar: 'تركيا', name_en: 'Turkey', flag: '🇹🇷' },
  { code: 'OTHER', name_ar: 'أخرى', name_en: 'Other', flag: '🌍' },
];

// ============================================
// Languages (ISO 639-1 + region)
// ============================================

export interface Language {
  code: string;
  name_ar: string;
  name_en: string;
  native_name: string;
}

export const LANGUAGES: Language[] = [
  { code: 'ar', name_ar: 'العربية', name_en: 'Arabic', native_name: 'العربية' },
  { code: 'ar-SA', name_ar: 'العربية (السعودية)', name_en: 'Arabic (Saudi Arabia)', native_name: 'العربية (السعودية)' },
  { code: 'ar-EG', name_ar: 'العربية (مصر)', name_en: 'Arabic (Egypt)', native_name: 'العربية (مصر)' },
  { code: 'ar-AE', name_ar: 'العربية (الإمارات)', name_en: 'Arabic (UAE)', native_name: 'العربية (الإمارات)' },
  { code: 'en', name_ar: 'الإنجليزية', name_en: 'English', native_name: 'English' },
  { code: 'en-US', name_ar: 'الإنجليزية (أمريكا)', name_en: 'English (US)', native_name: 'English (US)' },
  { code: 'en-GB', name_ar: 'الإنجليزية (بريطانيا)', name_en: 'English (UK)', native_name: 'English (UK)' },
  { code: 'fr', name_ar: 'الفرنسية', name_en: 'French', native_name: 'Français' },
  { code: 'tr', name_ar: 'التركية', name_en: 'Turkish', native_name: 'Türkçe' },
  { code: 'de', name_ar: 'الألمانية', name_en: 'German', native_name: 'Deutsch' },
  { code: 'es', name_ar: 'الإسبانية', name_en: 'Spanish', native_name: 'Español' },
  { code: 'other', name_ar: 'أخرى', name_en: 'Other', native_name: 'Other' },
];

// ============================================
// Channel Status Labels
// ============================================

export const CHANNEL_STATUS_LABELS: Record<string, { ar: string; en: string; color: string }> = {
  pending: { ar: 'قيد المراجعة', en: 'Pending Review', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' },
  approved: { ar: 'منشورة', en: 'Published', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
  rejected: { ar: 'مرفوضة', en: 'Rejected', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
  suspended: { ar: 'معلقة', en: 'Suspended', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400' },
};

export const CHANNEL_STATUS_OPTIONS = [
  { value: 'pending', label_ar: 'قيد المراجعة', label_en: 'Pending Review' },
  { value: 'approved', label_ar: 'منشورة', label_en: 'Published' },
  { value: 'rejected', label_ar: 'مرفوضة', label_en: 'Rejected' },
  { value: 'suspended', label_ar: 'معلقة', label_en: 'Suspended' },
];

// ============================================
// Report Reasons
// ============================================

export const REPORT_REASONS: Record<string, { ar: string; en: string }> = {
  spam: { ar: 'محتوى مزعج/سبام', en: 'Spam' },
  scam: { ar: 'احتيال/نصب', en: 'Scam/Fraud' },
  inappropriate: { ar: 'محتوى غير لائق', en: 'Inappropriate Content' },
  copyright: { ar: 'انتهاك حقوق الملكية', en: 'Copyright Violation' },
  misleading: { ar: 'محتوى مضلل', en: 'Misleading Content' },
  offensive: { ar: 'محتوى مهين', en: 'Offensive Content' },
  fake: { ar: 'قناة مزيفة/محتالة', en: 'Fake/Impersonation' },
  other: { ar: 'أخرى', en: 'Other' },
};

export const REPORT_REASON_OPTIONS = Object.entries(REPORT_REASONS).map(([value, labels]) => ({
  value,
  label_ar: labels.ar,
  label_en: labels.en,
}));

export const REPORT_STATUS_LABELS: Record<string, { ar: string; en: string; color: string }> = {
  pending: { ar: 'قيد المراجعة', en: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  reviewed: { ar: 'تمت المراجعة', en: 'Reviewed', color: 'bg-blue-100 text-blue-800' },
  resolved: { ar: 'تم الحل', en: 'Resolved', color: 'bg-green-100 text-green-800' },
  dismissed: { ar: 'مرفوض', en: 'Dismissed', color: 'bg-gray-100 text-gray-800' },
};

// ============================================
// Sort Options
// ============================================

export const SORT_OPTIONS = [
  { value: 'newest', label_ar: 'الأحدث', label_en: 'Newest' },
  { value: 'oldest', label_ar: 'الأقدم', label_en: 'Oldest' },
  { value: 'az', label_ar: 'أ-ي (أبجدي)', label_en: 'A-Z' },
  { value: 'za', label_ar: 'ي-أ (عكسي)', label_en: 'Z-A' },
  { value: 'featured', label_ar: 'المميزة أولاً', label_en: 'Featured First' },
];

// ============================================
// Category Icons (Lucide)
// ============================================

export const CATEGORY_ICONS: Record<string, string> = {
  education: 'graduation-cap',
  entertainment: 'film',
  gaming: 'gamepad-2',
  cooking: 'chef-hat',
  sports: 'dumbbell',
  technology: 'cpu',
  news: 'newspaper',
  travel: 'plane',
  podcast: 'mic',
  music: 'music',
  'language-learning': 'languages',
  'business-economy': 'briefcase',
  religious: 'book-open',
  other: 'more-horizontal',
};

// ============================================
// Pagination Defaults
// ============================================

export const PAGINATION_DEFAULTS = {
  channels_per_page: 12,
  admin_channels_per_page: 20,
  admin_reports_per_page: 25,
  admin_faq_per_page: 20,
};

// ============================================
// Image Upload Limits
// ============================================

export const IMAGE_UPLOAD_LIMITS = {
  max_size_mb: 5,
  max_size_bytes: 5 * 1024 * 1024,
  allowed_types: ['image/jpeg', 'image/png', 'image/webp'],
  allowed_extensions: ['.jpg', '.jpeg', '.png', '.webp'],
};

// ============================================
// Rate Limiting
// ============================================

export const RATE_LIMITS = {
  channel_submission_per_ip_per_day: 5,
  channel_submission_per_ip_per_hour: 2,
  report_per_ip_per_hour: 10,
  api_requests_per_minute: 60,
};

// ============================================
// YouTube URL Patterns
// ============================================

export const YOUTUBE_URL_PATTERNS = [
  /^https?:\/\/(www\.)?youtube\.com\/channel\/[UC][\w-]{21,}/,
  /^https?:\/\/(www\.)?youtube\.com\/c\/[\w-]+/,
  /^https?:\/\/(www\.)?youtube\.com\/user\/[\w-]+/,
  /^https?:\/\/(www\.)?youtube\.com\/@[\w-]+/,
  /^https?:\/\/youtu\.be\/[\w-]+/,
];

export const YOUTUBE_CHANNEL_ID_PATTERN = /^[UC][\w-]{21,}$/;

// ============================================
// Admin Secret Path Validation
// ============================================

export const ADMIN_PATH_MIN_LENGTH = 8;
export const ADMIN_PATH_MAX_LENGTH = 32;
export const ADMIN_PATH_PATTERN = /^[a-z0-9-]+$/;

// ============================================
// Feature Flags (from site_settings)
// ============================================

export interface FeatureFlags {
  enable_captcha: boolean;
  enable_rate_limiting: boolean;
  auto_approve_channels: boolean;
  require_email_verification: boolean;
  maintenance_mode: boolean;
}

// ============================================
// Navigation
// ============================================

export const PUBLIC_NAV_ITEMS = [
  { key: 'home', href: '/', label_ar: 'الرئيسية', label_en: 'Home' },
  { key: 'channels', href: '/channels', label_ar: 'استكشف القنوات', label_en: 'Explore Channels' },
  { key: 'add', href: '/add-channel', label_ar: 'أضف قناتك', label_en: 'Add Channel' },
  { key: 'about', href: '/about', label_ar: 'عن المنصة', label_en: 'About' },
  { key: 'contact', href: '/contact', label_ar: 'تواصل معنا', label_en: 'Contact' },
];

export const ADMIN_NAV_ITEMS = [
  { key: 'dashboard', href: '/dashboard', label_ar: 'لوحة التحكم', label_en: 'Dashboard', icon: 'layout-dashboard' },
  { key: 'channels', href: '/channels', label_ar: 'إدارة القنوات', label_en: 'Channels', icon: 'tv' },
  { key: 'pending', href: '/channels/pending', label_ar: 'القنوات المعلقة', label_en: 'Pending', icon: 'clock' },
  { key: 'categories', href: '/categories', label_ar: 'التصنيفات', label_en: 'Categories', icon: 'folder-tree' },
  { key: 'settings', href: '/settings', label_ar: 'إعدادات الموقع', label_en: 'Settings', icon: 'settings' },
  { key: 'faq', href: '/faq', label_ar: 'الأسئلة الشائعة', label_en: 'FAQ', icon: 'help-circle' },
  { key: 'reports', href: '/reports', label_ar: 'البلاغات', label_en: 'Reports', icon: 'flag' },
];

// ============================================
// Default SEO
// ============================================

export const DEFAULT_SEO = {
  site_name: 'YouTube Connect',
  title_ar: 'YouTube Connect - اكتشف قنوات يوتيوب جديدة',
  title_en: 'YouTube Connect - Discover New YouTube Channels',
  description_ar: 'منصة مجانية لاكتشاف قنوات يوتيوب جديدة وعرض قناتك لجمهور مهتم. تصفح آلاف القنوات في مكان واحد.',
  description_en: 'Free platform to discover new YouTube channels and showcase yours to interested audiences. Browse thousands of channels in one place.',
  keywords_ar: 'يوتيوب, قنوات, صناع محتوى, اكتشاف, يوتيوب كونكت, YouTube Connect',
  keywords_en: 'youtube, channels, creators, discover, youtube connect',
  og_image: '/images/og-image.png',
  twitter_handle: '@youtubeconnect',
};

// ============================================
// Helper Functions
// ============================================

export function getCountryByCode(code: string): Country | undefined {
  return COUNTRIES.find(c => c.code === code);
}

export function getLanguageByCode(code: string): Language | undefined {
  return LANGUAGES.find(l => l.code === code);
}

export function getCategoryIcon(slug: string): string {
  return CATEGORY_ICONS[slug] || 'tv';
}

export function getChannelStatusLabel(status: string, lang: 'ar' | 'en' = 'ar'): string {
  return CHANNEL_STATUS_LABELS[status]?.[lang] || status;
}

export function getChannelStatusColor(status: string): string {
  return CHANNEL_STATUS_LABELS[status]?.color || 'bg-gray-100 text-gray-800';
}

export function getReportReasonLabel(reason: string, lang: 'ar' | 'en' = 'ar'): string {
  return REPORT_REASONS[reason]?.[lang] || reason;
}

export function validateYouTubeUrl(url: string): boolean {
  return YOUTUBE_URL_PATTERNS.some(pattern => pattern.test(url));
}

export function extractYouTubeChannelId(url: string): string | null {
  // Try to extract channel ID from various URL formats
  const patterns = [
    /youtube\.com\/channel\/([UC][\w-]{21,})/,
    /youtube\.com\/c\/([\w-]+)/,
    /youtube\.com\/user\/([\w-]+)/,
    /youtube\.com\/@([\w-]+)/,
    /youtu\.be\/([\w-]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }
  return null;
}