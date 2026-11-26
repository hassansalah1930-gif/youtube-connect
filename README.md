# YouTube Connect

> **Discover Channels. Connect Creators.**

منصة مجانية احترافية تجمع أصحاب قنوات YouTube في مكان واحد لتسهيل اكتشاف القنوات الجديدة والوصول لجمهور مهتم.

![YouTube Connect](public/images/og-image.png)

## المميزات

- **مجانية 100%** - لا رسوم، لا اشتراكات، لا تكاليف خفية
- **بدون تسجيل دخول** - أي شخص يمكنه إضافة قناته مباشرة
- **دعم RTL/LTR** - العربية والإنجليزية مع تبديل فوري
- **وضع داكن/فاتح** - مع حفظ التفضيل
- **استكشاف القنوات** - بحث، فلاتر، ترتيب، وتقسيم صفحات
- **لوحة إدارة محمية** - مسار سري + كلمة مرور
- **قاعدة بيانات حقيقية** - PostgreSQL عبر Supabase
- **رفع الصور** - إلى Supabase Storage
- **نظام إبلاغ** - للحفاظ على جودة المنصة
- **Responsive Design** - يعمل على جميع الأجهزة

## التقنيات المستخدمة

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **Icons**: Lucide React
- **Database**: PostgreSQL (Supabase)
- **Storage**: Supabase Storage
- **Forms**: React Hook Form + Zod
- **State**: React Context + Hooks
- **Internationalization**: Custom i18n solution
- **Theming**: next-themes

## متطلبات التشغيل

- Node.js 18+
- pnpm (مفضل) أو npm
- حساب Supabase

## الإعداد السريع

### 1. استنساخ المشروع

```bash
git clone <repository-url>
cd youtube-connect
```

### 2. تثبيت التبعيات

```bash
pnpm install
```

### 3. إعداد متغيرات البيئة

```bash
cp .env.example .env.local
```

قم بتحرير `.env.local` وإضافة قيمك:

```env
# Supabase (مطلوب)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Admin Security (مطلوب)
ADMIN_SECRET_PATH=your-secret-path-here
ADMIN_PASSWORD=your-strong-password

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=YouTube Connect
```

### 4. إعداد قاعدة البيانات

1. أنشئ مشروع جديد في [Supabase](https://supabase.com)
2. اذهب إلى SQL Editor
3. نفذ ملفات الـ migrations بالترتيب:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_categories_seed.sql`
   - `supabase/migrations/003_faq_seed.sql`
   - `supabase/migrations/004_site_settings_seed.sql`
4. نفذ إعدادات Storage:
   - `supabase/storage.sql`

### 5. تشغيل المشروع

```bash
# Development
pnpm dev

# Production Build
pnpm build
pnpm start
```

المشروع سيعمل على: `http://localhost:3000`

## هيكل المشروع

```
youtube-connect/
├── app/                          # Next.js App Router
│   ├── [locale]/                 # صفحات متعددة اللغات
│   │   ├── page.tsx              # Landing Page
│   │   ├── channels/             # دليل القنوات
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx     # تفاصيل القناة
│   │   ├── add-channel/page.tsx  # إضافة قناة
│   │   ├── about/page.tsx        # عن المنصة
│   │   ├── contact/page.tsx      # تواصل معنا
│   │   ├── faq/page.tsx          # الأسئلة الشائعة
│   │   └── layout.tsx
│   ├── (admin)/                  # لوحة الإدارة (محمية)
│   │   ├── layout.tsx
│   │   ├── login/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── channels/page.tsx
│   │   ├── channels/pending/page.tsx
│   │   ├── categories/page.tsx
│   │   ├── settings/page.tsx
│   │   ├── faq/page.tsx
│   │   ├── reports/page.tsx
│   │   └── api/auth/route.ts
│   ├── api/                      # API Routes
│   │   ├── channels/route.ts
│   │   ├── channels/[id]/route.ts
│   │   ├── channels/[id]/approve/route.ts
│   │   ├── channels/[id]/reject/route.ts
│   │   ├── channels/[id]/feature/route.ts
│   │   ├── upload/route.ts
│   │   ├── reports/route.ts
│   │   ├── reports/[id]/route.ts
│   │   └── admin/
│   │       ├── categories/route.ts
│   │       ├── categories/[id]/route.ts
│   │       ├── settings/route.ts
│   │       ├── faq/route.ts
│   │       └── faq/[id]/route.ts
│   ├── layout.tsx                # Root Layout
│   ├── globals.css
│   └── middleware.ts             # Admin protection
├── components/                   # React Components
│   ├── ui/                       # shadcn/ui components
│   ├── layout/                   # Header, Footer, AdminSidebar
│   ├── providers/                # Theme, Language Providers
│   └── channels/                 # Channel-specific components
├── lib/                          # Utilities & Config
│   ├── supabase/                 # Supabase clients
│   ├── utils/                    # Validation, YouTube, Helpers, Rate-limit
│   ├── i18n/                     # Internationalization
│   │   ├── dictionaries/         # ar.json, en.json
│   │   └── index.ts
│   └── constants/                # Countries, Languages, Categories
├── types/                        # TypeScript types
├── hooks/                        # Custom React hooks
├── supabase/                     # Database migrations
│   └── migrations/
├── public/                       # Static assets
├── .env.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## متغيرات البيئة

| المتغير | مطلوب | الوصف |
|-----------|--------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | نعم | رابط مشروع Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | نعم | مفتاح Supabase العام |
| `SUPABASE_SERVICE_ROLE_KEY` | نعم | مفتاح الخدمة (للإدارة) |
| `ADMIN_SECRET_PATH` | نعم | المسار السري للإدارة (مثال: `admin-x7k9m2`) |
| `ADMIN_PASSWORD` | نعم | كلمة مرور لوحة الإدارة |
| `NEXT_PUBLIC_APP_URL` | نعم | رابط التطبيق |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | لا | مفتاح Cloudflare Turnstile |
| `TURNSTILE_SECRET_KEY` | لا | مفتاح Turnstile السري |
| `UPSTASH_REDIS_REST_URL` | لا | رابط Redis للـ Rate Limiting |
| `UPSTASH_REDIS_REST_TOKEN` | لا | توكن Redis |

## النشر على Vercel

1. ادفع الكود إلى GitHub
2. استورد المشروع في Vercel
3. أضف متغيرات البيئة في إعدادات المشروع
4. انقر Deploy

### متغيرات البيئة للإنتاج

تأكد من تحديث:
- `NEXT_PUBLIC_APP_URL` إلى رابط الإنتاج
- `ADMIN_SECRET_PATH` إلى قيمة قوية وفريدة
- `ADMIN_PASSWORD` إلى كلمة مرور قوية

## لوحة الإدارة

الوصول: `https://your-domain.com/{ADMIN_SECRET_PATH}/dashboard`

المميزات:
- إحصائيات شاملة
- إدارة القنوات (عرض، تعديل، موافقة، رفض، حذف، تميز)
- إدارة التصنيفات
- إعدادات الموقع (نصوص، SEO، ميزات)
- إدارة الأسئلة الشائعة
- مراجعة البلاغات

## قاعدة البيانات

### الجداول الرئيسية

- **channels** - القنوات مع جميع البيانات
- **categories** - تصنيفات المحتوى (14 تصنيف افتراضي)
- **reports** - البلاغات على القنوات
- **site_settings** - إعدادات الموقع الديناميكية
- **faq** - الأسئلة الشائعة
- **admin_users** - مستخدمو الإدارة (للمستقبل)
- **audit_logs** - سجل التدقيق

### سياسات الأمان (RLS)

- قراءة عامة للقنوات المعتمدة فقط
- إدخال عام للقنوات والبلاغات
- وصول كامل للـ Service Role (الإدارة)

## API Endpoints

### عامة
- `GET /api/channels` - قائمة القنوات مع فلاتر
- `POST /api/channels` - إضافة قناة جديدة
- `GET /api/channels/[id]` - تفاصيل قناة
- `POST /api/reports` - إرسال بلاغ

### الإدارة (محمية)
- `GET /api/admin/categories` - قائمة التصنيفات
- `POST /api/admin/categories` - إضافة تصنيف
- `PATCH /api/admin/categories/[id]` - تعديل تصنيف
- `DELETE /api/admin/categories/[id]` - حذف تصنيف
- `GET /api/admin/settings` - إعدادات الموقع
- `PATCH /api/admin/settings` - تحديث إعدادات
- `GET /api/admin/faq` - الأسئلة الشائعة
- `POST /api/admin/faq` - إضافة سؤال
- `PATCH /api/admin/faq/[id]` - تعديل سؤال
- `DELETE /api/admin/faq/[id]` - حذف سؤال

## الأمان

- ✅ Input Validation (Client + Server) using Zod
- ✅ SQL Injection Prevention (Supabase parameterized queries)
- ✅ XSS Protection (React auto-escaping + sanitization)
- ✅ YouTube URL Validation
- ✅ Rate Limiting (In-memory + Upstash Redis ready)
- ✅ CAPTCHA Support (Cloudflare Turnstile)
- ✅ Duplicate Channel Prevention
- ✅ Image Size/Type Validation
- ✅ Admin Routes Protected (Secret path + Password)
- ✅ Service Role Keys Never Exposed to Client
- ✅ Environment Variables for Secrets
- ✅ Security Headers (CSP, X-Frame-Options, etc.)

## التطوير

### إضافة مكون UI جديد

```bash
# المكونات في components/ui/
# اتبع نمط shadcn/ui
```

### إضافة صفحة جديدة

```bash
# في app/[locale]/page-name/page.tsx
```

### تحديث الترجمات

```bash
# في lib/i18n/dictionaries/ar.json و en.json
```

### تشغيل الفحوصات

```bash
pnpm lint        # ESLint
pnpm type-check  # TypeScript
pnpm build       # Production build test
```

## المساهمة

1. Fork المشروع
2. أنشئ فرع للميزة (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push للفرع (`git push origin feature/amazing-feature`)
5. افتح Pull Request

## الترخيص

هذا المشروع مرخص تحت رخصة MIT - راجع ملف [LICENSE](LICENSE) للتفاصيل.

## الدعم

- **البريد الإلكتروني**: hello@youtubeconnect.com
- **المشاكل**: GitHub Issues
- **التوثيق**: هذا الملف + تعليقات الكود

## خارطة الطريق

- [ ] تطبيق جوال (React Native)
- [ ] إشعارات فورية
- [ ] تحليلات متقدمة للقنوات
- [ ] نظام تعليقات وتقييمات
- [ ] API عامة للمطورين
- [ ] تكامل مع YouTube Data API
- [ ] دعم لغات إضافية

---

**صنع بـ ❤️ لصناع المحتوى العرب والعالم**

[YouTube Connect](https://youtubeconnect.com) - Discover Channels. Connect Creators.