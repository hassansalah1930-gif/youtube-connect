"use client";

import * as React from "react";
import { Metadata } from "next";
import { useRouter } from "next/navigation";
import { Youtube, Upload, CheckCircle, AlertCircle, Loader2, Image as ImageIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { useLanguage } from "@/components/providers/language-provider";
import { COUNTRIES, LANGUAGES, IMAGE_UPLOAD_LIMITS, YOUTUBE_URL_PATTERNS } from "@/lib/constants";
import { validateImageFile, validateYouTubeUrl } from "@/lib/utils/validation";
import { cn } from "@/lib/utils/helpers";

interface PageProps {
  params: { locale: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? 'أضف قناتك - YouTube Connect' : 'Add Your Channel - YouTube Connect',
    description: locale === 'ar'
      ? 'أضف قناتك على يوتيوب مجاناً وانضم لآلاف صناع المحتوى. مراجعة خلال 24-48 ساعة.'
      : 'Add your YouTube channel for free and join thousands of creators. Review within 24-48 hours.',
  };
}

const CATEGORIES = [
  { id: 'education', name_ar: 'تعليم', name_en: 'Education' },
  { id: 'entertainment', name_ar: 'ترفيه', name_en: 'Entertainment' },
  { id: 'gaming', name_ar: 'ألعاب', name_en: 'Gaming' },
  { id: 'cooking', name_ar: 'طبخ', name_en: 'Cooking' },
  { id: 'sports', name_ar: 'رياضة', name_en: 'Sports' },
  { id: 'technology', name_ar: 'تقنية', name_en: 'Technology' },
  { id: 'news', name_ar: 'أخبار', name_en: 'News' },
  { id: 'travel', name_ar: 'سفر', name_en: 'Travel' },
  { id: 'podcast', name_ar: 'بودكاست', name_en: 'Podcast' },
  { id: 'music', name_ar: 'موسيقى', name_en: 'Music' },
  { id: 'language-learning', name_ar: 'تعليم لغات', name_en: 'Language Learning' },
  { id: 'business-economy', name_ar: 'اقتصاد وأعمال', name_en: 'Business & Economy' },
  { id: 'religious', name_ar: 'محتوى ديني', name_en: 'Religious Content' },
  { id: 'other', name_ar: 'أخرى', name_en: 'Other' },
];

export default function AddChannelPage({ params }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const { t } = useLanguage();
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imageError, setImageError] = React.useState<string | null>(null);
  const [urlError, setUrlError] = React.useState<string | null>(null);
  const [formData, setFormData] = React.useState({
    channel_name: '',
    channel_url: '',
    description: '',
    category_id: '',
    owner_name: '',
    country: '',
    language: '',
    email: '',
    whatsapp: '',
    facebook_url: '',
    instagram_url: '',
    twitter_url: '',
    tiktok_url: '',
    website_url: '',
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    // Clear URL error when user types
    if (name === 'channel_url' && urlError) {
      setUrlError(null);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setImageError(validation.error || 'Invalid file');
      setImageFile(null);
      setImagePreview(null);
      return;
    }

    setImageError(null);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageError(null);
    // Reset file input
    const input = document.getElementById('channel-image') as HTMLInputElement;
    if (input) input.value = '';
  };

  const validateUrl = (url: string) => {
    const result = validateYouTubeUrl(url);
    if (!result.valid) {
      setUrlError(result.error || 'Invalid URL');
      return false;
    }
    setUrlError(null);
    return true;
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.channel_name.trim()) {
      newErrors.channel_name = locale === 'ar' ? 'اسم القناة مطلوب' : 'Channel name is required';
    } else if (formData.channel_name.trim().length < 2) {
      newErrors.channel_name = locale === 'ar' ? 'اسم القناة يجب أن يكون حرفين على الأقل' : 'Channel name must be at least 2 characters';
    }

    if (!formData.channel_url.trim()) {
      newErrors.channel_url = locale === 'ar' ? 'رابط القناة مطلوب' : 'Channel URL is required';
    } else if (!validateUrl(formData.channel_url)) {
      newErrors.channel_url = urlError || (locale === 'ar' ? 'رابط يوتيوب غير صحيح' : 'Invalid YouTube URL');
    }

    if (!formData.description.trim()) {
      newErrors.description = locale === 'ar' ? 'الوصف مطلوب' : 'Description is required';
    } else if (formData.description.trim().length < 20) {
      newErrors.description = locale === 'ar' ? 'الوصف يجب أن يكون 20 حرفاً على الأقل' : 'Description must be at least 20 characters';
    }

    if (!formData.category_id) {
      newErrors.category_id = locale === 'ar' ? 'اختر تصنيفاً للقناة' : 'Please select a category';
    }

    if (!formData.owner_name.trim()) {
      newErrors.owner_name = locale === 'ar' ? 'اسم المالك مطلوب' : 'Owner name is required';
    }

    if (!formData.country) {
      newErrors.country = locale === 'ar' ? 'اختر الدولة' : 'Please select a country';
    }

    if (!formData.language) {
      newErrors.language = locale === 'ar' ? 'اختر اللغة' : 'Please select a language';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = locale === 'ar' ? 'بريد إلكتروني غير صحيح' : 'Invalid email address';
    }

    if (formData.facebook_url && !isValidUrl(formData.facebook_url)) {
      newErrors.facebook_url = locale === 'ar' ? 'رابط فيسبوك غير صحيح' : 'Invalid Facebook URL';
    }

    if (formData.instagram_url && !isValidUrl(formData.instagram_url)) {
      newErrors.instagram_url = locale === 'ar' ? 'رابط انستجرام غير صحيح' : 'Invalid Instagram URL';
    }

    if (formData.twitter_url && !isValidUrl(formData.twitter_url)) {
      newErrors.twitter_url = locale === 'ar' ? 'رابط تويتر غير صحيح' : 'Invalid Twitter URL';
    }

    if (formData.tiktok_url && !isValidUrl(formData.tiktok_url)) {
      newErrors.tiktok_url = locale === 'ar' ? 'رابط تيك توك غير صحيح' : 'Invalid TikTok URL';
    }

    if (formData.website_url && !isValidUrl(formData.website_url)) {
      newErrors.website_url = locale === 'ar' ? 'رابط الموقع غير صحيح' : 'Invalid website URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) formDataToSend.append(key, value);
      });

      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }

      const response = await fetch(`/${locale}/api/channels`, {
        method: 'POST',
        body: formDataToSend,
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.errors) {
          setErrors(result.errors);
        }
        throw new Error(result.error || result.message || 'Failed to submit');
      }

      toast({
        title: locale === 'ar' ? 'تم الإرسال بنجاح!' : 'Submitted Successfully!',
        description: locale === 'ar'
          ? 'تم إرسال قناتك بنجاح، وستظهر في المنصة بعد مراجعتها (عادة خلال 24-48 ساعة).'
          : 'Your channel has been submitted successfully and will appear on the platform after review (typically within 24-48 hours).',
        variant: 'success',
      });

      // Reset form
      setFormData({
        channel_name: '',
        channel_url: '',
        description: '',
        category_id: '',
        owner_name: '',
        country: '',
        language: '',
        email: '',
        whatsapp: '',
        facebook_url: '',
        instagram_url: '',
        twitter_url: '',
        tiktok_url: '',
        website_url: '',
      });
      setImageFile(null);
      setImagePreview(null);

      // Redirect to channels page after delay
      setTimeout(() => {
        router.push(`/${locale}/channels`);
      }, 3000);

    } catch (error) {
      toast({
        title: locale === 'ar' ? 'حدث خطأ' : 'Error',
        description: error instanceof Error ? error.message : (locale === 'ar' ? 'لم نتمكن من إرسال طلبك. يرجى المحاولة مرة أخرى.' : 'Failed to submit. Please try again.'),
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const tLabel = (ar: string, en: string) => locale === 'ar' ? ar : en;

  return (
    <div className="min-h-screen bg-background">
      {/* Page Header */}
      <section className="bg-gradient-to-b from-navy-900/95 via-navy-800/90 to-navy-900 pt-28 pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-youtube-500/10 px-4 py-1.5 text-sm font-medium text-youtube-400 mb-6">
            <Youtube className="h-4 w-4" aria-hidden="true" />
            <span>{locale === 'ar' ? 'إضافة قناة جديدة' : 'Add New Channel'}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            {tLabel('أضف قناتك', 'Add Your Channel')}
          </h1>
          <p className="text-lg text-navy-200/80 max-w-2xl mx-auto">
            {tLabel(
              'انضم لآلاف صناع المحتوى واجعل قناتك تظهر لجمهور مهتم',
              'Join thousands of creators and make your channel discoverable to interested audiences'
            )}
          </p>
        </div>
      </section>

      {/* Form */}
      <section className="section bg-background -mt-6">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle>{tLabel('بيانات القناة', 'Channel Information')}</CardTitle>
              <CardDescription>
                {tLabel('املأ البيانات التالية لإضافة قناتك (تستغرق المراجعة 24-48 ساعة)', 'Fill in the details below to submit your channel (review takes 24-48 hours)')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                {/* Channel Name */}
                <div>
                  <Label htmlFor="channel_name">{tLabel('اسم القناة', 'Channel Name')} <span className="text-destructive">*</span></Label>
                  <Input
                    id="channel_name"
                    name="channel_name"
                    value={formData.channel_name}
                    onChange={handleChange}
                    placeholder={tLabel('مثال: قناة أحمد للتعليم', 'e.g., Ahmed Education Channel')}
                    error={errors.channel_name}
                    disabled={submitting}
                    autoComplete="off"
                  />
                </div>

                {/* Channel URL */}
                <div>
                  <Label htmlFor="channel_url">{tLabel('رابط القناة على يوتيوب', 'YouTube Channel URL')} <span className="text-destructive">*</span></Label>
                  <div className="relative">
                    <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground rtl:left-auto rtl:right-3" aria-hidden="true" />
                    <Input
                      id="channel_url"
                      name="channel_url"
                      value={formData.channel_url}
                      onChange={handleChange}
                      onBlur={(e) => validateUrl(e.target.value)}
                      placeholder={tLabel('https://youtube.com/@channelname أو https://youtube.com/channel/UC...', 'https://youtube.com/@channelname or https://youtube.com/channel/UC...')}
                      error={errors.channel_name || urlError}
                      disabled={submitting}
                      className="pl-10 rtl:pl-4 rtl:pr-10"
                      autoComplete="off"
                    />
                  </div>
                  {urlError && (
                    <p className="mt-1.5 text-sm text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" aria-hidden="true" />
                      {urlError}
                    </p>
                  )}
                  <p className="mt-1.5 text-sm text-muted-average">
                    {tLabel('يجب أن يكون رابط قناة يوتيوب صحيحاً', 'Must be a valid YouTube channel URL')}
                  </p>
                </div>

                {/* Description */}
                <div>
                  <Label htmlFor="description">{tLabel('وصف القناة', 'Channel Description')} <span className="text-destructive">*</span></Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder={tLabel('صف محتوى قناتك، نوع الفيديوهات، الجمهور المستهدف...', 'Describe your channel content, video types, target audience...')}
                    error={errors.description}
                    disabled={submitting}
                    rows={4}
                    autoComplete="off"
                  />
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {tLabel('20 حرف على الأقل، 5000 حرف كحد أقصى', 'Minimum 20 characters, maximum 5000 characters')}
                  </p>
                </div>

                {/* Category */}
                <div>
                  <Label htmlFor="category_id">{tLabel('تصنيف القناة', 'Channel Category')} <span className="text-destructive">*</span></Label>
                  <Select value={formData.category_id} onValueChange={(value) => setFormData(prev => ({ ...prev, category_id: value }))}>
                    <SelectTrigger id="category_id" error={!!errors.category_id}>
                      <SelectValue placeholder={tLabel('اختر التصنيف المناسب', 'Select appropriate category')} />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {locale === 'ar' ? cat.name_ar : cat.name_en}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category_id && <p className="form-error">{errors.category_id}</p>}
                </div>

                {/* Image Upload */}
                <div>
                  <Label>{tLabel('صورة القناة / الشعار', 'Channel Image / Logo')}</Label>
                  <div className="relative">
                    <input
                      type="file"
                      id="channel-image"
                      accept={IMAGE_UPLOAD_LIMITS.allowed_types.join(',')}
                      onChange={handleImageChange}
                      className="sr-only"
                      disabled={submitting}
                    />
                    <div
                      className={cn(
                        "border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer",
                        imagePreview ? "border-transparent bg-muted/50" : "border-border hover:border-primary/50",
                        submitting && "pointer-events-none opacity-50"
                      )}
                      onClick={() => !submitting && document.getElementById('channel-image')?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') document.getElementById('channel-image')?.click(); }}
                    >
                      {imagePreview ? (
                        <div className="relative max-w-xs mx-auto">
                          <img src={imagePreview} alt="Preview" className="rounded-lg max-h-48 w-auto mx-auto" />
                          <button
                            type="button"
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeImage(); }}
                            className="absolute top-2 right-2 p-1 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
                            aria-label={tLabel('إزالة الصورة', 'Remove image')}
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-3">
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Upload className="h-7 w-7" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{tLabel('انقر لرفع صورة أو اسحبها إلى هنا', 'Click to upload or drag and drop')}</p>
                            <p className="text-sm text-muted-foreground">
                              {tLabel('JPEG, PNG, WebP - حد أقصى 5 ميجابايت', 'JPEG, PNG, WebP - Max 5MB')}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  {imageError && (
                    <p className="mt-1.5 text-sm text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" aria-hidden="true" />
                      {imageError}
                    </p>
                  )}
                </div>

                <Separator />

                {/* Owner Info */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="owner_name">{tLabel('اسم صاحب القناة', 'Channel Owner Name')} <span className="text-destructive">*</span></Label>
                    <Input
                      id="owner_name"
                      name="owner_name"
                      value={formData.owner_name}
                      onChange={handleChange}
                      placeholder={tLabel('اسمك أو اسم القناة الرسمي', 'Your name or official channel name')}
                      error={errors.owner_name}
                      disabled={submitting}
                      autoComplete="name"
                    />
                  </div>
                </div>

                {/* Country & Language */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="country">{tLabel('الدولة', 'Country')} <span className="text-destructive">*</span></Label>
                    <Select value={formData.country} onValueChange={(value) => setFormData(prev => ({ ...prev, country: value }))}>
                      <SelectTrigger id="country" error={!!errors.country}>
                        <SelectValue placeholder={tLabel('اختر دولتك', 'Select your country')} />
                      </SelectTrigger>
                      <SelectContent>
                        {COUNTRIES.map((c) => (
                          <SelectItem key={c.code} value={c.code}>
                            {c.flag} {locale === 'ar' ? c.name_ar : c.name_en}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.country && <p className="form-error">{errors.country}</p>}
                  </div>

                  <div>
                    <Label htmlFor="language">{tLabel('لغة المحتوى', 'Content Language')} <span className="text-destructive">*</span></Label>
                    <Select value={formData.language} onValueChange={(value) => setFormData(prev => ({ ...prev, language: value }))}>
                      <SelectTrigger id="language" error={!!errors.language}>
                        <SelectValue placeholder={tLabel('اختر لغة المحتوى الأساسية', 'Select primary content language')} />
                      </SelectTrigger>
                      <SelectContent>
                        {LANGUAGES.map((l) => (
                          <SelectItem key={l.code} value={l.code}>
                            {locale === 'ar' ? l.name_ar : l.name_en}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.language && <p className="form-error">{errors.language}</p>}
                  </div>
                </div>

                <Separator />

                {/* Contact Info (Optional) */}
                <div>
                  <Label className="flex items-center gap-2">
                    <span>{tLabel('معلومات التواصل (اختيارية)', 'Contact Information (Optional)')}</span>
                    <span className="text-xs text-muted-foreground">({tLabel('ستظهر للعامة إذا أضفتها', 'Will be public if provided')})</span>
                  </Label>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">{tLabel('البريد الإلكتروني', 'Email')}</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="example@email.com"
                      error={errors.email}
                      disabled={submitting}
                      autoComplete="email"
                    />
                  </div>

                  <div>
                    <Label htmlFor="whatsapp">{tLabel('رقم الواتساب', 'WhatsApp Number')}</Label>
                    <Input
                      id="whatsapp"
                      name="whatsapp"
                      value={formData.whatsapp}
                      onChange={handleChange}
                      placeholder="+966501234567"
                      disabled={submitting}
                      autoComplete="tel"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="facebook_url">{tLabel('رابط صفحة فيسبوك', 'Facebook Page URL')}</Label>
                    <Input
                      id="facebook_url"
                      name="facebook_url"
                      type="url"
                      value={formData.facebook_url}
                      onChange={handleChange}
                      placeholder="https://facebook.com/yourpage"
                      error={errors.facebook_url}
                      disabled={submitting}
                      autoComplete="url"
                    />
                  </div>

                  <div>
                    <Label htmlFor="instagram_url">{tLabel('رابط انستجرام', 'Instagram URL')}</Label>
                    <Input
                      id="instagram_url"
                      name="instagram_url"
                      type="url"
                      value={formData.instagram_url}
                      onChange={handleChange}
                      placeholder="https://instagram.com/yourprofile"
                      error={errors.instagram_url}
                      disabled={submitting}
                      autoComplete="url"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="twitter_url">{tLabel('رابط تويتر (اختياري)', 'Twitter URL (Optional)')}</Label>
                    <Input
                      id="twitter_url"
                      name="twitter_url"
                      type="url"
                      value={formData.twitter_url}
                      onChange={handleChange}
                      placeholder="https://twitter.com/yourhandle"
                      error={errors.twitter_url}
                      disabled={submitting}
                      autoComplete="url"
                    />
                  </div>

                  <div>
                    <Label htmlFor="tiktok_url">{tLabel('رابط تيك توك (اختياري)', 'TikTok URL (Optional)')}</Label>
                    <Input
                      id="tiktok_url"
                      name="tiktok_url"
                      type="url"
                      value={formData.tiktok_url}
                      onChange={handleChange}
                      placeholder="https://tiktok.com/@yourhandle"
                      error={errors.tiktok_url}
                      disabled={submitting}
                      autoComplete="url"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="website_url">{tLabel('رابط الموقع الإلكتروني (اختياري)', 'Website URL (Optional)')}</Label>
                  <Input
                    id="website_url"
                    name="website_url"
                    type="url"
                    value={formData.website_url}
                    onChange={handleChange}
                    placeholder="https://yourwebsite.com"
                    error={errors.website_url}
                    disabled={submitting}
                    autoComplete="url"
                  />
                </div>

                {/* Guidelines */}
                <div className="rounded-lg bg-muted/50 p-4 border">
                  <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" aria-hidden="true" />
                    {tLabel('إرشادات الإضافة', 'Submission Guidelines')}
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">✓ {tLabel('القناة يجب أن تكون نشطة على يوتيوب ولها محتوى منشور', 'Channel must be active on YouTube with published content')}</li>
                    <li className="flex items-start gap-2">✓ {tLabel('المحتوى يجب أن يكون أصلياً ولا ينتهك حقوق الملكية', 'Content must be original and not violate copyright')}</li>
                    <li className="flex items-start gap-2">✓ {tLabel('لا يتم قبول قنوات السبام أو المحتوى المضلل أو الضار', 'Spam, misleading, or harmful content channels are not accepted')}</li>
                    <li className="flex items-start gap-2">✓ {tLabel('المراجعة تستغرق عادة 24-48 ساعة', 'Review typically takes 24-48 hours')}</li>
                    <li className="flex items-start gap-2">✓ {tLabel('ستتلقى إشعاراً عند الموافقة أو الرفض مع السبب', 'You\'ll be notified upon approval or rejection with reason')}</li>
                  </ul>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  size="xl"
                  variant="youtube"
                  className="w-full"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2" aria-hidden="true" />
                      {tLabel('جاري الإرسال...', 'Submitting...')}
                    </>
                  ) : (
                    <>
                      <Youtube className="h-5 w-5 mr-2" aria-hidden="true" />
                      {tLabel('إرسال للمراجعة', 'Submit for Review')}
                    </>
                  )}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  {tLabel('بإرسال هذا النموذج، أنت توافق على', 'By submitting this form, you agree to our')}
                  <a href={`/${locale}/terms`} className="text-primary hover:underline ml-1">{tLabel('شروط الاستخدام', 'Terms of Service')}</a>
                  {tLabel('و', 'and')}
                  <a href={`/${locale}/privacy`} className="text-primary hover:underline ml-1">{tLabel('سياسة الخصوصية', 'Privacy Policy')}</a>
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-navy-900 text-center">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            {tLabel('هل لديك أسئلة؟', 'Have Questions?')}
          </h2>
          <p className="text-navy-200 mb-6 max-w-2xl mx-auto">
            {tLabel('تحقق من الأسئلة الشائعة أو تواصل معنا', 'Check our FAQ or contact us')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href={`/${locale}/faq`}>
              <Button variant="outline" className="bg-transparent border-white/20 text-white hover:bg-white/10">
                {tLabel('الأسئلة الشائعة', 'FAQ')}
              </Button>
            </a>
            <a href={`/${locale}/contact`}>
              <Button variant="youtube">
                {tLabel('تواصل معنا', 'Contact Us')}
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}