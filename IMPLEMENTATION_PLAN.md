# YouTube Connect - خطة التنفيذ الشاملة

## المرحلة 1: إعداد المشروع وقاعدة البيانات
- [x] 1.1 إنشاء مشروع Next.js 14+ مع TypeScript و Tailwind CSS
- [x] 1.2 تثبيت وتكوين shadcn/ui
- [x] 1.3 إعداد Supabase (PostgreSQL + Storage)
- [x] 1.4 إنشاء جداول قاعدة البيانات (migrations)
- [x] 1.5 إعداد متغيرات البيئة (.env.example)

## المرحلة 2: البنية الأساسية والـ Layout
- [x] 2.1 إنشاء Root Layout مع دعم RTL/LTR
- [x] 2.2 إنشاء Header و Footer احترافي
- [x] 2.3 إعداد Theme Provider (Dark/Light mode)
- [x] 2.4 إعداد i18n (العربية/الإنجليزية)
- [x] 2.5 إنشاء مكونات UI الأساسية (Button, Card, Input, etc.)

## المرحلة 3: الصفحة الرئيسية (Landing Page)
- [x] 3.1 Hero Section مع الإحصائيات
- [x] 3.2 قسم "كيف تعمل المنصة"
- [x] 3.3 قسم القنوات المميزة
- [x] 3.4 قسم أحدث القنوات
- [x] 3.5 FAQ Section
- [x] 3.6 Footer احترافي

## المرحلة 4: صفحة إضافة قناة
- [x] 4.1 نموذج إضافة قناة شامل مع validation
- [x] 4.2 رفع الصور إلى Supabase Storage
- [x] 4.3 التحقق من رابط YouTube
- [x] 4.4 منع تكرار القنوات
- [x] 4.5 رسالة نجاح/خطأ واضحة

## المرحلة 5: دليل القنوات (Channels Directory)
- [x] 5.1 صفحة استكشاف القنوات مع Grid Cards
- [x] 5.2 مربع بحث فوري
- [x] 5.3 فلاتر: التصنيف، الدولة، اللغة
- [x] 5.4 ترتيب: الأحدث، أبجدي
- [x] 5.5 Pagination
- [x] 5.6 حالة عدم وجود نتائج

## المرحلة 6: صفحة تفاصيل القناة
- [x] 6.1 عرض تفاصيل القناة الكاملة
- [x] 6.2 زر زيارة القناة على YouTube
- [x] 6.3 زر نسخ الرابط
- [x] 6.4 قنوات مشابهة
- [x] 6.5 زر الإبلاغ عن القناة

## المرحلة 7: نظام الإبلاغ
- [x] 7.1 Modal/نموذج الإبلاغ
- [x] 7.2 حفظ البلاغات في قاعدة البيانات
- [x] 7.3 عرض البلاغات في لوحة الإدارة

## المرحلة 8: لوحة الإدارة (Admin Dashboard)
- [x] 8.1 حماية بمسار سري (Environment Variable)
- [x] 8.2 Dashboard مع الإحصائيات
- [x] 8.3 مراجعة القنوات (قبول/رفض/تعديل/حذف)
- [x] 8.4 تحديد القنوات المميزة
- [x] 8.5 إدارة التصنيفات
- [x] 8.6 إدارة إعدادات الموقع
- [x] 8.7 إدارة FAQ
- [x] 8.8 إدارة البلاغات

## المرحلة 9: الأمان والحماية
- [x] 9.1 Input Validation (Client + Server)
- [x] 9.2 Rate Limiting
- [x] 9.3 CAPTCHA (اختياري)
- [x] 9.4 حماية من XSS و SQL Injection
- [x] 9.5 التحقق من امتدادات وأحجام الصور
- [x] 9.6 حماية مسارات الإدارة

## المرحلة 10: الاختبارات والتوثيق
- [x] 10.1 اختبار جميع الوظائف الأساسية
- [x] 10.2 اختبار الاستجابة (Responsive)
- [x] 10.3 إنشاء README.md شامل
- [x] 10.4 إنشاء .env.example

---

## هيكل المجلدات المقترح

```
youtube-connect/
├── app/
│   ├── (public)/
│   │   ├── layout.tsx
│   │   ├── page.tsx                    # Landing Page
│   │   ├── channels/
│   │   │   ├── page.tsx                # Channels Directory
│   │   │   └── [id]/
│   │   │       └── page.tsx            # Channel Details
│   │   ├── add-channel/
│   │   │   └── page.tsx                # Add Channel Form
│   │   ├── about/
│   │   │   └── page.tsx
│   │   └── contact/
│   │       └── page.tsx
│   ├── (admin)/
│   │   ├── layout.tsx                  # Admin Layout (protected)
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── channels/
│   │   │   ├── page.tsx                # All Channels Management
│   │   │   ├── pending/
│   │   │   │   └── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx            # Channel Review
│   │   ├── categories/
│   │   │   └── page.tsx
│   │   ├── settings/
│   │   │   └── page.tsx
│   │   ├── faq/
│   │   │   └── page.tsx
│   │   └── reports/
│   │       └── page.tsx
│   ├── api/
│   │   ├── channels/
│   │   │   ├── route.ts                # GET (list), POST (create)
│   │   │   ├── [id]/
│   │   │   │   ├── route.ts            # GET, PATCH, DELETE
│   │   │   │   ├── approve/route.ts
│   │   │   │   ├── reject/route.ts
│   │   │   │   └── feature/route.ts
│   │   ├── categories/
│   │   │   └── route.ts
│   │   ├── reports/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       └── route.ts
│   │   ├── upload/
│   │   │   └── route.ts                # Image upload
│   │   └── admin/
│   │       └── verify/route.ts         # Admin verification
│   └── layout.tsx                      # Root Layout
├── components/
│   ├── ui/                             # shadcn/ui components
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── AdminSidebar.tsx
│   ├── channels/
│   │   ├── ChannelCard.tsx
│   │   ├── ChannelGrid.tsx
│   │   ├── ChannelFilters.tsx
│   │   ├── ChannelDetail.tsx
│   │   └── AddChannelForm.tsx
│   ├── admin/
│   │   ├── AdminStats.tsx
│   │   ├── ChannelReviewTable.tsx
│   │   ├── CategoryManager.tsx
│   │   └── ReportManager.tsx
│   ├── common/
│   │   ├── LanguageSwitcher.tsx
│   │   ├── ThemeToggle.tsx
│   │   ├── SearchBox.tsx
│   │   └── Pagination.tsx
│   └── forms/
│       ├── ReportModal.tsx
│       └── ImageUpload.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── admin.ts
│   ├── utils/
│   │   ├── validation.ts
│   │   ├── youtube.ts
│   │   ├── helpers.ts
│   │   └── rate-limit.ts
│   ├── i18n/
│   │   ├── config.ts
│   │   ├── dictionaries/
│   │   │   ├── ar.json
│   │   │   └── en.json
│   │   └── index.ts
│   └── constants/
│       ├── categories.ts
│       ├── countries.ts
│       └── languages.ts
├── types/
│   ├── channel.ts
│   ├── category.ts
│   ├── report.ts
│   └── index.ts
├── hooks/
│   ├── useChannels.ts
│   ├── useCategories.ts
│   ├── useTheme.ts
│   └── useLanguage.ts
├── public/
│   ├── images/
│   └── favicon.ico
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql
│       ├── 002_categories_seed.sql
│       ├── 003_faq_seed.sql
│       └── 004_site_settings_seed.sql
├── .env.example
├── .env.local (not committed)
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── README.md
└── middleware.ts                       # Admin route protection
```

---

## متغيرات البيئة المطلوبة (.env.example)

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Admin Security
ADMIN_SECRET_PATH=your-secret-admin-path (e.g., "admin-panel-x7k9m2")
ADMIN_PASSWORD=your_strong_admin_password

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=YouTube Connect

# Optional: CAPTCHA
NEXT_PUBLIC_TURNSTILE_SITE_KEY=your_turnstile_site_key
TURNSTILE_SECRET_KEY=your_turnstile_secret_key

# Optional: Rate Limiting (Upstash Redis)
UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token

# Image Upload
NEXT_PUBLIC_MAX_IMAGE_SIZE_MB=5
NEXT_PUBLIC_ALLOWED_IMAGE_TYPES=image/jpeg,image/png,image/webp
```

---

## ملخص المهام المتبقية

بعد الانتهاء من التخطيط، سأنتقل للتنفيذ الفعلي بالمراحل المذكورة أعلاه.