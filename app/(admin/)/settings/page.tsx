"use client";

import * as React from "react";
import { Metadata } from "next";
import { Save, Loader2, RotateCcw, Youtube, Users, Globe, Sparkles, Clock, TrendingUp, LayoutDashboard, Tv, FolderTree, Settings, HelpCircle, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { useLanguage } from "@/components/providers/language-provider";
import { cn } from "@/lib/utils/helpers";

interface PageProps {
  params: { locale: string };
}

const ADMIN_SECRET_PATH = process.env.NEXT_PUBLIC_ADMIN_SECRET_PATH || "admin-panel-x7k9m2";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? 'إعدادات الموقع - YouTube Connect' : 'Site Settings - YouTube Connect',
    robots: 'noindex, nofollow',
  };
}

const SETTINGS_SECTIONS = [
  { id: 'hero', label_ar: 'قسم الهيرو', label_en: 'Hero Section', icon: LayoutDashboard },
  { id: 'stats', label_ar: 'الإحصائيات', label_en: 'Statistics', icon: TrendingUp },
  { id: 'how_it_works', label_ar: 'كيف تعمل المنصة', label_en: 'How It Works', icon: Users },
  { id: 'featured', label_ar: 'القنوات المميزة', label_en: 'Featured Channels', icon: Sparkles },
  { id: 'latest', label_ar: 'أحدث القنوات', label_en: 'Latest Channels', icon: Clock },
  { id: 'cta', label_ar: 'دعوة للعمل', label_en: 'Call to Action', icon: Youtube },
  { id: 'footer', label_ar: 'التذييل', label_en: 'Footer', icon: Globe },
  { id: 'seo', label_ar: 'تحسين محركات البحث', label_en: 'SEO', icon: TrendingUp },
  { id: 'features', label_ar: 'ميزات المنصة', label_en: 'Platform Features', icon: Settings },
] as const;

type SettingKey = typeof SETTINGS_SECTIONS[number]['id'];

const DEFAULT_SETTINGS: Record<SettingKey, any> = {
  hero: {
    hero_title_ar: 'اكتشف قنوات يوتيوب جديدة وعرّف العالم بقناتك',
    hero_title_en: 'Discover New YouTube Channels & Showcase Yours to the World',
    hero_subtitle_ar: 'منصة مجانية تجمع صناع المحتوى وتساعدك على اكتشاف القنوات الجديدة والوصول إلى جمهور مهتم بمحتواك.',
    hero_subtitle_en: 'A free platform bringing content creators together to help you discover new channels and reach an audience interested in your content.',
  },
  stats: {
    stats_total_channels: 0,
    stats_total_categories: 14,
    stats_total_countries: 0,
    stats_new_this_month: 0,
  },
  how_it_works: {
    how_it_works_steps: [
      { step: 1, title_ar: 'أضف قناتك', title_en: 'Add Your Channel', desc_ar: 'املأ النموذج البسيط ببيانات قناتك', desc_en: 'Fill the simple form with your channel data', icon: 'plus-circle' },
      { step: 2, title_ar: 'المراجعة', title_en: 'Review', desc_ar: 'فريقنا يراجع القناة للتأكد من جودتها', desc_en: 'Our team reviews the channel for quality', icon: 'check-circle' },
      { step: 3, title_ar: 'الظهور', title_en: 'Get Discovered', desc_ar: 'تظهر قناتك في الدليل ويزورها المهتمون', desc_en: 'Your channel appears in the directory for discovery', icon: 'eye' },
    ],
  },
  featured: {
    featured_section_title_ar: 'قنوات مميزة',
    featured_section_title_en: 'Featured Channels',
    featured_section_subtitle_ar: 'قنوات مختارة بعناية لتنوع محتواها وجودته',
    featured_section_subtitle_en: 'Carefully selected channels for content diversity and quality',
  },
  latest: {
    latest_section_title_ar: 'أحدث القنوات',
    latest_section_title_en: 'Latest Channels',
    latest_section_subtitle_ar: 'اكتشف أحدث القنوات المضافة إلى منصتنا',
    latest_section_subtitle_en: 'Discover the latest channels added to our platform',
  },
  cta: {
    cta_title_ar: 'هل لديك قناة يوتيوب؟',
    cta_title_en: 'Got a YouTube Channel?',
    cta_subtitle_ar: 'انضم لآلاف صناع المحتوى وابدأ بالوصول لجمهور جديد اليوم',
    cta_subtitle_en: 'Join thousands of creators and start reaching new audiences today',
    cta_button_text_ar: 'أضف قناتك مجانًا',
    cta_button_text_en: 'Add Your Channel Free',
  },
  footer: {
    footer_description_ar: 'منصة مجانية تجمع صناع محتوى يوتيوب وتساعد الجمهور على اكتشاف قنوات جديدة ومتنوعة.',
    footer_description_en: 'A free platform bringing YouTube creators together to help audiences discover new and diverse channels.',
    contact_email: 'hello@youtubeconnect.com',
    contact_address_ar: 'القاهرة، مصر',
    contact_address_en: 'Cairo, Egypt',
    social_facebook: 'https://facebook.com/youtubeconnect',
    social_twitter: 'https://twitter.com/youtubeconnect',
    social_instagram: 'https://instagram.com/youtubeconnect',
    social_linkedin: 'https://linkedin.com/company/youtubeconnect',
    social_youtube: 'https://youtube.com/@youtubeconnect',
  },
  seo: {
    seo_site_name: 'YouTube Connect',
    seo_default_title_ar: 'YouTube Connect - اكتشف قنوات يوتيوب جديدة',
    seo_default_title_en: 'YouTube Connect - Discover New YouTube Channels',
    seo_default_description_ar: 'منصة مجانية لاكتشاف قنوات يوتيوب جديدة وعرض قناتك لجمهور مهتم. تصفح آلاف القنوات في مكان واحد.',
    seo_default_description_en: 'Free platform to discover new YouTube channels and showcase yours to interested audiences. Browse thousands of channels in one place.',
    seo_keywords_ar: 'يوتيوب, قنوات, صناع محتوى, اكتشاف, يوتيوب كونكت, YouTube Connect',
    seo_keywords_en: 'youtube, channels, creators, discover, youtube connect',
    seo_og_image: '',
  },
  features: {
    enable_captcha: false,
    enable_rate_limiting: true,
    auto_approve_channels: false,
    require_email_verification: false,
    maintenance_mode: false,
    maintenance_message_ar: 'المنصة تحت الصيانة، نعود قريباً',
    maintenance_message_en: 'Platform under maintenance, back soon',
  },
};

function SettingInput({ label, name, value, onChange, type = 'text', placeholder, disabled, locale }: {
  label: string;
  name: string;
  value: any;
  onChange: (name: string, value: any) => void;
  type?: 'text' | 'number' | 'url' | 'email';
  placeholder?: string;
  disabled?: boolean;
  locale: 'ar' | 'en';
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      {type === 'textarea' ? (
        <Textarea id={name} value={value} onChange={(e) => onChange(name, e.target.value)} placeholder={placeholder} disabled={disabled} />
      ) : (
        <Input id={name} type={type} value={value} onChange={(e) => onChange(name, e.target.value)} placeholder={placeholder} disabled={disabled} />
      )}
    </div>
  );
}

function SwitchSetting({ label, name, value, onChange, description, disabled, locale }: {
  label: string;
  name: string;
  value: boolean;
  onChange: (name: string, value: boolean) => void;
  description?: string;
  disabled?: boolean;
  locale: 'ar' | 'en';
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b last:border-0">
      <div>
        <Label htmlFor={name} className="font-medium">{label}</Label>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <Switch
        id={name}
        checked={value}
        onCheckedChange={(checked) => onChange(name, checked)}
        disabled={disabled}
      />
    </div>
  );
}

export default async function AdminSettingsPage({ params }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const { t } = useLanguage();
  const ADMIN_SECRET_PATH = process.env.NEXT_PUBLIC_ADMIN_SECRET_PATH || "admin-panel-x7k9m2";

  const [settings, setSettings] = React.useState<Record<string, any>>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = React.useState<SettingKey>('hero');
  const [saving, setSaving] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);

  // Load settings from server
  React.useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch(`/${locale}/${ADMIN_SECRET_PATH}/api/admin/settings?public=false`);
        const data = await response.json();
        if (data.success && data.data) {
          const loadedSettings = { ...DEFAULT_SETTINGS };
          data.data.forEach((s: any) => {
            // Find which section this setting belongs to
            Object.keys(DEFAULT_SETTINGS).forEach(section => {
              if (loadedSettings[section] && loadedSettings[section][s.setting_key] !== undefined) {
                loadedSettings[section][s.setting_key] = s.setting_value;
              }
            });
          });
          setSettings(loadedSettings);
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      } finally {
        setLoaded(true);
      }
    }
    loadSettings();
  }, [locale]);

  const handleChange = (section: SettingKey, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: { ...prev[section], [key]: value }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updates: { key: string; value: any }[] = [];
      Object.entries(settings).forEach(([section, sectionData]) => {
        Object.entries(sectionData).forEach(([key, value]) => {
          updates.push({ key, value });
        });
      });

      const response = await fetch(`/${locale}/${ADMIN_SECRET_PATH}/api/admin/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates }),
      });

      const data = await response.json();
      if (data.success) {
        toast({
          title: t('تم الحفظ', 'Saved'),
          description: t('تم حفظ الإعدادات بنجاح', 'Settings saved successfully'),
          variant: 'success',
        });
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      toast({
        title: t('خطأ', 'Error'),
        description: error instanceof Error ? error.message : t('فشل في الحفظ', 'Failed to save'),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = (section: SettingKey) => {
    setSettings(prev => ({ ...prev, [section]: { ...DEFAULT_SETTINGS[section] } }));
  };

  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t('إعدادات الموقع', 'Site Settings')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('تعديل النصوص والإعدادات العامة للموقع', 'Modify site texts and general settings')}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleReset(activeTab)} disabled={saving}>
            <RotateCcw className="h-4 w-4 mr-2" />
            {t('إعادة تعيين التبويب', 'Reset Tab')}
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                {t('جاري الحفظ...', 'Saving...')}
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                {t('حفظ جميع التغييرات', 'Save All Changes')}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-1">
          {SETTINGS_SECTIONS.map((section) => (
            <TabsTrigger key={section.id} value={section.id} className="gap-2 px-3 py-2 text-xs">
              <section.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{locale === 'ar' ? section.label_ar : section.label_en}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {SETTINGS_SECTIONS.map((section) => (
          <TabsContent key={section.id} value={section.id} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <section.icon className="h-5 w-5" />
                  {locale === 'ar' ? section.label_ar : section.label_en}
                </CardTitle>
                <CardDescription>
                  {t(`إعدادات ${locale === 'ar' ? section.label_ar : section.label_en}`, `Settings for ${section.label_en}`)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {renderSectionFields(section.id, settings[section.id], handleChange, locale, t)}
                <Button variant="outline" onClick={() => handleReset(section.id)} className="w-full">
                  {t('إعادة تعيين هذا القسم', 'Reset this section')}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function renderSectionFields(section: SettingKey, sectionData: any, onChange: (section: SettingKey, key: string, value: any) => void, locale: 'ar' | 'en', t: (ar: string, en: string) => string) {
  const fields: Record<SettingKey, any[]> = {
    hero: [
      { key: 'hero_title_ar', label: t('العنوان الرئيسي (AR)', 'Main Title (AR)'), type: 'text' },
      { key: 'hero_title_en', label: t('العنوان الرئيسي (EN)', 'Main Title (EN)'), type: 'text' },
      { key: 'hero_subtitle_ar', label: t('الوصف الفرعي (AR)', 'Subtitle (AR)'), type: 'textarea' },
      { key: 'hero_subtitle_en', label: t('الوصف الفرعي (EN)', 'Subtitle (EN)'), type: 'textarea' },
    ],
    stats: [
      { key: 'stats_total_channels', label: t('إجمالي القنوات', 'Total Channels'), type: 'number' },
      { key: 'stats_total_categories', label: t('إجمالي التصنيفات', 'Total Categories'), type: 'number' },
      { key: 'stats_total_countries', label: t('إجمالي الدول', 'Total Countries'), type: 'number' },
      { key: 'stats_new_this_month', label: t('قنوات جديدة هذا الشهر', 'New This Month'), type: 'number' },
    ],
    how_it_works: [
      { key: 'how_it_works_steps', label: t('خطوات كيف تعمل المنصة', 'How It Works Steps'), type: 'json' },
    ],
    featured: [
      { key: 'featured_section_title_ar', label: t('عنوان القسم (AR)', 'Section Title (AR)'), type: 'text' },
      { key: 'featured_section_title_en', label: t('عنوان القسم (EN)', 'Section Title (EN)'), type: 'text' },
      { key: 'featured_section_subtitle_ar', label: t('وصف القسم (AR)', 'Section Subtitle (AR)'), type: 'textarea' },
      { key: 'featured_section_subtitle_en', label: t('وصف القسم (EN)', 'Section Subtitle (EN)'), type: 'textarea' },
    ],
    latest: [
      { key: 'latest_section_title_ar', label: t('عنوان القسم (AR)', 'Section Title (AR)'), type: 'text' },
      { key: 'latest_section_title_en', label: t('عنوان القسم (EN)', 'Section Title (EN)'), type: 'text' },
      { key: 'latest_section_subtitle_ar', label: t('وصف القسم (AR)', 'Section Subtitle (AR)'), type: 'textarea' },
      { key: 'latest_section_subtitle_en', label: t('وصف القسم (EN)', 'Section Subtitle (EN)'), type: 'textarea' },
    ],
    cta: [
      { key: 'cta_title_ar', label: t('العنوان (AR)', 'Title (AR)'), type: 'text' },
      { key: 'cta_title_en', label: t('العنوان (EN)', 'Title (EN)'), type: 'text' },
      { key: 'cta_subtitle_ar', label: t('الوصف (AR)', 'Subtitle (AR)'), type: 'textarea' },
      { key: 'cta_subtitle_en', label: t('الوصف (EN)', 'Subtitle (EN)'), type: 'textarea' },
      { key: 'cta_button_text_ar', label: t('نص الزر (AR)', 'Button Text (AR)'), type: 'text' },
      { key: 'cta_button_text_en', label: t('نص الزر (EN)', 'Button Text (EN)'), type: 'text' },
    ],
    footer: [
      { key: 'footer_description_ar', label: t('الوصف (AR)', 'Description (AR)'), type: 'textarea' },
      { key: 'footer_description_en', label: t('الوصف (EN)', 'Description (EN)'), type: 'textarea' },
      { key: 'contact_email', label: t('بريد التواصل', 'Contact Email'), type: 'email' },
      { key: 'contact_address_ar', label: t('العنوان (AR)', 'Address (AR)'), type: 'text' },
      { key: 'contact_address_en', label: t('العنوان (EN)', 'Address (EN)'), type: 'text' },
      { key: 'social_facebook', label: 'Facebook URL', type: 'url' },
      { key: 'social_twitter', label: 'Twitter URL', type: 'url' },
      { key: 'social_instagram', label: 'Instagram URL', type: 'url' },
      { key: 'social_linkedin', label: 'LinkedIn URL', type: 'url' },
      { key: 'social_youtube', label: 'YouTube URL', type: 'url' },
    ],
    seo: [
      { key: 'seo_site_name', label: t('اسم الموقع', 'Site Name'), type: 'text' },
      { key: 'seo_default_title_ar', label: t('العنوان الافتراضي (AR)', 'Default Title (AR)'), type: 'text' },
      { key: 'seo_default_title_en', label: t('العنوان الافتراضي (EN)', 'Default Title (EN)'), type: 'text' },
      { key: 'seo_default_description_ar', label: t('الوصف الافتراضي (AR)', 'Default Description (AR)'), type: 'textarea' },
      { key: 'seo_default_description_en', label: t('الوصف الافتراضي (EN)', 'Default Description (EN)'), type: 'textarea' },
      { key: 'seo_keywords_ar', label: t('الكلمات المفتاحية (AR)', 'Keywords (AR)'), type: 'text' },
      { key: 'seo_keywords_en', label: t('الكلمات المفتاحية (EN)', 'Keywords (EN)'), type: 'text' },
      { key: 'seo_og_image', label: t('صورة Open Graph', 'Open Graph Image'), type: 'url' },
    ],
    features: [
      { key: 'enable_captcha', label: t('تفعيل الكابتشا', 'Enable CAPTCHA'), type: 'boolean', desc: t('يتطلب مفاتيح Cloudflare Turnstile', 'Requires Cloudflare Turnstile keys') },
      { key: 'enable_rate_limiting', label: t('تفعيل الحد من المعدل', 'Enable Rate Limiting'), type: 'boolean', desc: t('يمنع إساءة استخدام النماذج', 'Prevents form abuse') },
      { key: 'auto_approve_channels', label: t('الموافقة التلقائية', 'Auto Approve Channels'), type: 'boolean', desc: t('تخطي المراجعة اليدوية (غير مستحسن)', 'Skip manual review (not recommended)') },
      { key: 'require_email_verification', label: t('اشتراط التحقق من البريد', 'Require Email Verification'), type: 'boolean', desc: t('يتطلب التحقق من البريد قبل النشر', 'Require email verification before publishing') },
      { key: 'maintenance_mode', label: t('وضع الصيانة', 'Maintenance Mode'), type: 'boolean', desc: t('إخفاء الموقع عن الزوار', 'Hide site from visitors') },
      { key: 'maintenance_message_ar', label: t('رسالة الصيانة (AR)', 'Maintenance Message (AR)'), type: 'text' },
      { key: 'maintenance_message_en', label: t('رسالة الصيانة (EN)', 'Maintenance Message (EN)'), type: 'text' },
    ],
  };

  const sectionFields = fields[section] || [];

  return (
    <div className="space-y-6">
      {sectionFields.map((field) => (
        <div key={field.key} className="space-y-2">
          {field.type === 'boolean' ? (
            <SwitchSetting
              label={field.label}
              name={field.key}
              value={sectionData[field.key] || false}
              onChange={(name, value) => onChange(section, name, value)}
              description={field.desc}
              locale={locale}
            />
          ) : field.type === 'json' ? (
            <div className="space-y-2">
              <Label>{field.label}</Label>
              <Textarea
                value={JSON.stringify(sectionData[field.key], null, 2)}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    onChange(section, field.key, parsed);
                  } catch {}
                }}
                rows={10}
                className="font-mono text-sm"
                placeholder="JSON Array"
              />
              <p className="text-xs text-muted-foreground">JSON Array format</p>
            </div>
          ) : field.type === 'textarea' ? (
            <SettingInput
              label={field.label}
              name={field.key}
              value={sectionData[field.key] || ''}
              onChange={(name, value) => onChange(section, name, value)}
              type="textarea"
              locale={locale}
            />
          ) : (
            <SettingInput
              label={field.label}
              name={field.key}
              value={sectionData[field.key] || ''}
              onChange={(name, value) => onChange(section, name, value)}
              type={field.type as any}
              locale={locale}
            />
          )}
        </div>
      ))}
    </div>
  );
}