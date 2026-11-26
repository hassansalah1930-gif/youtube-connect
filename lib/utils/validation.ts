// YouTube Connect - Validation Utilities
// Using Zod for schema validation

import { z } from 'zod';
import { YOUTUBE_URL_PATTERNS, IMAGE_UPLOAD_LIMITS } from '@/lib/constants';

// ============================================
// Channel Submission Schema
// ============================================

export const channelSubmissionSchema = z.object({
  channel_name: z.string()
    .min(2, { message: 'اسم القناة يجب أن يكون حرفين على الأقل' })
    .max(200, { message: 'اسم القناة طويل جداً' })
    .trim(),

  channel_url: z.string()
    .url({ message: 'رابط غير صحيح' })
    .refine(
      (url) => YOUTUBE_URL_PATTERNS.some(pattern => pattern.test(url)),
      { message: 'يجب أن يكون رابط قناة يوتيوب صحيحاً (youtube.com/channel/..., youtube.com/@..., إلخ)' }
    ),

  description: z.string()
    .min(20, { message: 'الوصف يجب أن يكون 20 حرفاً على الأقل' })
    .max(5000, { message: 'الوصف طويل جداً' })
    .trim(),

  category_id: z.string().uuid({ message: 'اختر تصنيفاً صحيحاً' }),

  owner_name: z.string()
    .min(2, { message: 'اسم المالك يجب أن يكون حرفين على الأقل' })
    .max(200, { message: 'اسم المالك طويل جداً' })
    .trim(),

  country: z.string()
    .length(2, { message: 'اختر دولة صحيحة' })
    .regex(/^[A-Z]{2}$/, { message: 'كود الدولة غير صحيح' }),

  language: z.string()
    .min(2, { message: 'اختر لغة صحيحة' })
    .max(10, { message: 'كود اللغة غير صحيح' }),

  email: z.string()
    .email({ message: 'بريد إلكتروني غير صحيح' })
    .max(320, { message: 'البريد الإلكتروني طويل جداً' })
    .optional()
    .or(z.literal('')),

  whatsapp: z.string()
    .max(50, { message: 'رقم الواتساب طويل جداً' })
    .optional()
    .or(z.literal('')),

  facebook_url: z.string()
    .url({ message: 'رابط فيسبوك غير صحيح' })
    .optional()
    .or(z.literal('')),

  instagram_url: z.string()
    .url({ message: 'رابط انستجرام غير صحيح' })
    .optional()
    .or(z.literal('')),

  twitter_url: z.string()
    .url({ message: 'رابط تويتر غير صحيح' })
    .optional()
    .or(z.literal('')),

  tiktok_url: z.string()
    .url({ message: 'رابط تيك توك غير صحيح' })
    .optional()
    .or(z.literal('')),

  website_url: z.string()
    .url({ message: 'رابط الموقع غير صحيح' })
    .optional()
    .or(z.literal('')),

  // CAPTCHA token (optional, validated server-side)
  turnstile_token: z.string().optional(),
});

export type ChannelSubmissionInput = z.infer<typeof channelSubmissionSchema>;

// ============================================
// Report Schema
// ============================================

export const reportSchema = z.object({
  channel_id: z.string().uuid({ message: 'معرف القناة غير صحيح' }),
  reason: z.enum([
    'spam', 'scam', 'inappropriate', 'copyright',
    'misleading', 'offensive', 'fake', 'other'
  ], { message: 'اختر سبباً صحيحاً للبلاغ' }),
  message: z.string()
    .min(10, { message: 'وصف البلاغ يجب أن يكون 10 أحرف على الأقل' })
    .max(2000, { message: 'وصف البلاغ طويل جداً' })
    .trim(),
});

export type ReportInput = z.infer<typeof reportSchema>;

// ============================================
// Admin Channel Review Schema
// ============================================

export const adminChannelReviewSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'suspended']),
  rejection_reason: z.string().max(1000).optional(),
  is_featured: z.boolean().optional(),
});

export type AdminChannelReviewInput = z.infer<typeof adminChannelReviewSchema>;

// ============================================
// Category Schema
// ============================================

export const categorySchema = z.object({
  name_ar: z.string().min(2).max(100).trim(),
  name_en: z.string().min(2).max(100).trim(),
  slug: z.string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, { message: 'المعرّف يجب أن يحتوي على حروف إنجليزية صغيرة وأرقام وشرطات فقط' })
    .trim(),
  description_ar: z.string().max(500).optional(),
  description_en: z.string().max(500).optional(),
  icon: z.string().max(50).optional(),
  display_order: z.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export type CategoryInput = z.infer<typeof categorySchema>;

// ============================================
// FAQ Schema
// ============================================

export const faqSchema = z.object({
  question_ar: z.string().min(5).max(500).trim(),
  answer_ar: z.string().min(10).max(5000).trim(),
  question_en: z.string().min(5).max(500).trim(),
  answer_en: z.string().min(10).max(5000).trim(),
  category: z.string().max(50).optional(),
  display_order: z.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export type FAQInput = z.infer<typeof faqSchema>;

// ============================================
// Site Setting Schema
// ============================================

export const siteSettingSchema = z.object({
  setting_key: z.string().min(2).max(100).trim(),
  setting_value: z.any(),
  setting_type: z.enum(['string', 'number', 'boolean', 'json', 'html']),
  description_ar: z.string().max(500).optional(),
  description_en: z.string().max(500).optional(),
  is_public: z.boolean().default(false),
});

export type SiteSettingInput = z.infer<typeof siteSettingSchema>;

// ============================================
// Image Validation
// ============================================

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  // Check file type
  if (!IMAGE_UPLOAD_LIMITS.allowed_types.includes(file.type)) {
    return {
      valid: false,
      error: 'نوع الملف غير مدعوم. يرجى رفع صورة بتنسيق JPEG أو PNG أو WebP',
    };
  }

  // Check file size
  if (file.size > IMAGE_UPLOAD_LIMITS.max_size_bytes) {
    return {
      valid: false,
      error: `حجم الملف يتجاوز الحد المسموح (${IMAGE_UPLOAD_LIMITS.max_size_mb}MB)`,
    };
  }

  // Check file extension
  const ext = '.' + file.name.split('.').pop()?.toLowerCase();
  if (!IMAGE_UPLOAD_LIMITS.allowed_extensions.includes(ext)) {
    return {
      valid: false,
      error: 'امتداد الملف غير مدعوم',
    };
  }

  return { valid: true };
}

// ============================================
// YouTube URL Validation
// ============================================

export function validateYouTubeUrl(url: string): { valid: boolean; error?: string; channel_id?: string } {
  // Basic URL validation
  try {
    new URL(url);
  } catch {
    return { valid: false, error: 'رابط غير صحيح' };
  }

  // Check against YouTube patterns
  const isValid = YOUTUBE_URL_PATTERNS.some(pattern => pattern.test(url));
  if (!isValid) {
    return {
      valid: false,
      error: 'يجب أن يكون رابط قناة يوتيوب صحيحاً (مثال: youtube.com/channel/UC..., youtube.com/@channelname)',
    };
  }

  // Extract channel ID if possible
  const channel_id = extractYouTubeChannelId(url);

  return { valid: true, channel_id };
}

export function extractYouTubeChannelId(url: string): string | null {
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

// ============================================
// Sanitization
// ============================================

export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, ''')
    .replace(/\//g, '&#x2F;');
}

export function sanitizeText(input: string): string {
  return input
    .replace(/[<>\"'&]/g, '')
    .trim();
}

export function stripTags(input: string): string {
  return input.replace(/<[^>]*>/g, '');
}

// ============================================
// Rate Limiting Helpers
// ============================================

export function getClientIp(request: Request): string {
  // Check various headers for real IP
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }

  // Fallback - in development this might not work
  return 'unknown';
}

export function createRateLimitKey(ip: string, action: string): string {
  return `ratelimit:${action}:${ip}`;
}

// ============================================
// Validation Error Formatting
// ============================================

export function formatZodError(error: z.ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const path = issue.path.join('.');
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(issue.message);
  }

  return formatted;
}

export function getFirstZodError(error: z.ZodError): string {
  return error.issues[0]?.message || 'خطأ في التحقق من البيانات';
}

// ============================================
// Server-side Validation Functions
// ============================================

export async function validateChannelSubmission(data: unknown): Promise<{
  success: boolean;
  data?: ChannelSubmissionInput;
  errors?: Record<string, string[]>;
  message?: string;
}> {
  const result = channelSubmissionSchema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      errors: formatZodError(result.error),
      message: 'بيانات غير صالحة',
    };
  }

  return { success: true, data: result.data };
}

export async function validateReport(data: unknown): Promise<{
  success: boolean;
  data?: ReportInput;
  errors?: Record<string, string[]>;
  message?: string;
}> {
  const result = reportSchema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      errors: formatZodError(result.error),
      message: 'بيانات البلاغ غير صالحة',
    };
  }

  return { success: true, data: result.data };
}