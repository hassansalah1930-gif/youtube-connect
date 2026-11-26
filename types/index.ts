// YouTube Connect - Type Definitions

// ============================================
// Database Types (matching Supabase schema)
// ============================================

export interface Category {
  id: string;
  name_ar: string;
  name_en: string;
  slug: string;
  description_ar: string | null;
  description_en: string | null;
  icon: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Channel {
  id: string;
  channel_name: string;
  channel_url: string;
  channel_id: string | null;
  custom_url: string | null;
  description: string;
  category_id: string;
  image_url: string | null;
  image_path: string | null;
  owner_name: string;
  country: string;
  language: string;
  email: string | null;
  whatsapp: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  twitter_url: string | null;
  tiktok_url: string | null;
  website_url: string | null;
  status: ChannelStatus;
  is_featured: boolean;
  rejection_reason: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
  view_count: number;
  click_count: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  category?: Category;
}

export type ChannelStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface Report {
  id: string;
  channel_id: string;
  reporter_ip: string | null;
  reporter_user_agent: string | null;
  reason: ReportReason;
  message: string | null;
  status: ReportStatus;
  admin_notes: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  channel?: Channel;
}

export type ReportReason = 'spam' | 'scam' | 'inappropriate' | 'copyright' | 'misleading' | 'offensive' | 'fake' | 'other';
export type ReportStatus = 'pending' | 'reviewed' | 'resolved' | 'dismissed';

export interface SiteSetting {
  id: string;
  setting_key: string;
  setting_value: any;
  setting_type: 'string' | 'number' | 'boolean' | 'json' | 'html';
  description_ar: string | null;
  description_en: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface FAQ {
  id: string;
  question_ar: string;
  answer_ar: string;
  question_en: string;
  answer_en: string;
  category: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  password_hash: string;
  name: string | null;
  role: 'super_admin' | 'admin' | 'moderator';
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  admin_user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  old_data: any | null;
  new_data: any | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

// ============================================
// API Types
// ============================================

export interface ChannelSubmission {
  channel_name: string;
  channel_url: string;
  description: string;
  category_id: string;
  image_file?: File;
  owner_name: string;
  country: string;
  language: string;
  email?: string;
  whatsapp?: string;
  facebook_url?: string;
  instagram_url?: string;
  twitter_url?: string;
  tiktok_url?: string;
  website_url?: string;
  // CAPTCHA
  turnstile_token?: string;
}

export interface ChannelFilters {
  search?: string;
  category?: string;
  country?: string;
  language?: string;
  sort?: 'newest' | 'oldest' | 'az' | 'za' | 'featured';
  page?: number;
  per_page?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total_count: number;
  page: number;
  per_page: number;
  total_pages: number;
  has_more: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  errors?: Record<string, string[]>;
}

// ============================================
// Form Types
// ============================================

export interface ReportFormData {
  reason: ReportReason;
  message: string;
}

export interface AdminChannelReview {
  status: ChannelStatus;
  rejection_reason?: string;
  is_featured?: boolean;
}

// ============================================
// UI Types
// ============================================

export interface NavItem {
  label: string;
  href: string;
  icon?: string;
  children?: NavItem[];
}

export interface StatCard {
  label: string;
  value: string | number;
  change?: string;
  change_type?: 'increase' | 'decrease' | 'neutral';
  icon: string;
}

export interface LanguageOption {
  code: 'ar' | 'en';
  name: string;
  native_name: string;
  dir: 'rtl' | 'ltr';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'ar', name: 'Arabic', native_name: 'العربية', dir: 'rtl' },
  { code: 'en', name: 'English', native_name: 'English', dir: 'ltr' },
];

// ============================================
// Country & Language Types
// ============================================

export interface Country {
  code: string;
  name_ar: string;
  name_en: string;
  flag: string; // emoji flag
}

export interface Language {
  code: string;
  name_ar: string;
  name_en: string;
  native_name: string;
}

// ============================================
// SEO Types
// ============================================

export interface SEOData {
  title: string;
  description: string;
  keywords?: string;
  og_image?: string;
  og_type?: 'website' | 'article';
  twitter_card?: 'summary' | 'summary_large_image';
  canonical_url?: string;
  noindex?: boolean;
  nofollow?: boolean;
}

// ============================================
// Component Props Types
// ============================================

export interface ChannelCardProps {
  channel: Channel;
  variant?: 'default' | 'featured' | 'compact';
  show_actions?: boolean;
  on_view?: (id: string) => void;
  on_click?: (id: string) => void;
}

export interface ChannelGridProps {
  channels: Channel[];
  loading?: boolean;
  empty_message?: string;
  on_load_more?: () => void;
  has_more?: boolean;
}

export interface SearchFiltersProps {
  categories: Category[];
  countries: Country[];
  languages: Language[];
  current_filters: ChannelFilters;
  on_change: (filters: ChannelFilters) => void;
  on_search: (query: string) => void;
}