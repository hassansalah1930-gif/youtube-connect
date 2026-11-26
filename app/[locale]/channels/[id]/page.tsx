import * as React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Youtube, Copy, Check, MapPin, Globe, Mail, MessageCircle, Facebook, Instagram, Twitter, Flag, Loader2, ArrowRight, Heart, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { useLanguage } from "@/components/providers/language-provider";
import { getAdminClient } from "@/lib/supabase/admin";
import { COUNTRIES, LANGUAGES, CHANNEL_STATUS_LABELS } from "@/lib/constants";
import { DEFAULT_SEO } from "@/lib/constants";
import { toast } from "@/hooks/use-toast";

interface PageProps {
  params: { locale: string; id: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  try {
    const admin = getAdminClient();
    const { data: channel } = await admin
      .from('channels')
      .select(`
        *,
        categories (name_ar, name_en, slug)
      `)
      .eq('id', params.id)
      .eq('status', 'approved')
      .single();

    if (!channel) {
      return { title: locale === 'ar' ? 'قناة غير موجودة' : 'Channel Not Found' };
    }

    return {
      title: channel.channel_name,
      description: channel.description.substring(0, 160),
      openGraph: {
        title: channel.channel_name,
        description: channel.description.substring(0, 160),
        images: channel.image_url ? [channel.image_url] : [DEFAULT_SEO.og_image],
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: channel.channel_name,
        description: channel.description.substring(0, 160),
        images: channel.image_url ? [channel.image_url] : [DEFAULT_SEO.og_image],
      },
    };
  } catch {
    return { title: locale === 'ar' ? 'قناة غير موجودة' : 'Channel Not Found' };
  }
}

async function getChannelData(id: string) {
  try {
    const admin = getAdminClient();

    // Get channel with category
    const { data: channel, error } = await admin
      .from('channels')
      .select(`
        *,
        categories (id, name_ar, name_en, slug, icon)
      `)
      .eq('id', id)
      .eq('status', 'approved')
      .single();

    if (error || !channel) return null;

    // Increment view count
    await admin.rpc('increment_channel_view', { channel_uuid: id });

    // Get similar channels
    const { data: similarChannels } = await admin.rpc('get_similar_channels', {
      channel_uuid: id,
      limit_count: 4,
    });

    return {
      channel,
      similarChannels: similarChannels || [],
    };
  } catch (error) {
    console.error('Error fetching channel:', error);
    return null;
  }
}

function ContactLink({ icon: Icon, label, value, href, locale }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href?: string;
  locale: 'ar' | 'en';
}) {
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground truncate">{value}</p>
      </div>
      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors rtl:rotate-180" aria-hidden="true" />
    </a>
  );
}

function ReportDialog({ channelId, channelName, locale }: { channelId: string; channelName: string; locale: 'ar' | 'en' }) {
  const { t } = useLanguage();
  const [reason, setReason] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  const REPORT_REASONS = [
    { value: 'spam', label: locale === 'ar' ? 'محتوى مزعج/سبام' : 'Spam' },
    { value: 'scam', label: locale === 'ar' ? 'احتيال/نصب' : 'Scam/Fraud' },
    { value: 'inappropriate', label: locale === 'ar' ? 'محتوى غير لائق' : 'Inappropriate Content' },
    { value: 'copyright', label: locale === 'ar' ? 'انتهاك حقوق الملكية' : 'Copyright Violation' },
    { value: 'misleading', label: locale === 'ar' ? 'محتوى مضلل' : 'Misleading Content' },
    { value: 'offensive', label: locale === 'ar' ? 'محتوى مهين' : 'Offensive Content' },
    { value: 'fake', label: locale === 'ar' ? 'قناة مزيفة/محتالة' : 'Fake/Impersonation' },
    { value: 'other', label: locale === 'ar' ? 'أخرى' : 'Other' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason || !message.trim()) return;

    setSubmitting(true);
    try {
      const admin = getAdminClient();
      const { error } = await admin.from('reports').insert({
        channel_id: channelId,
        reason,
        message: message.trim(),
      });

      if (error) throw error;

      toast({
        title: locale === 'ar' ? 'تم الإرسال' : 'Submitted',
        description: locale === 'ar'
          ? 'تم إرسال البلاغ بنجاح، شكراً لمساعدتك في الحفاظ على جودة المنصة'
          : 'Report submitted successfully! Thank you for helping keep the platform quality high.',
        variant: 'success',
      });
      setOpen(false);
      setReason('');
      setMessage('');
    } catch (error) {
      toast({
        title: locale === 'ar' ? 'خطأ' : 'Error',
        description: locale === 'ar' ? 'فشل في إرسال البلاغ، يرجى المحاولة مرة أخرى' : 'Failed to submit report, please try again',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Flag className="h-4 w-4" aria-hidden="true" />
          {locale === 'ar' ? 'الإبلاغ' : 'Report'}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{locale === 'ar' ? 'الإبلاغ عن القناة' : 'Report Channel'}</DialogTitle>
          <DialogDescription>
            {locale === 'ar'
              ? `يرجى توضيح سبب الإبلاغ عن "${channelName}". سيتم مراجعة البلاغ من قبل فريقنا.`
              : `Please explain why you're reporting "${channelName}". Our team will review the report.`
            }
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                {locale === 'ar' ? 'سبب البلاغ' : 'Report Reason'}
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                required
              >
                <option value="">{locale === 'ar' ? 'اختر سبباً' : 'Select a reason'}</option>
                {REPORT_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                {locale === 'ar' ? 'تفاصيل البلاغ' : 'Report Details'}
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-y"
                placeholder={locale === 'ar' ? 'اشرح سبب البلاغ بالتفصيل...' : 'Explain the reason for the report in detail...'}
                required
                minLength={10}
                maxLength={2000}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {locale === 'ar' ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button type="submit" disabled={submitting} variant="destructive">
              {submitting ? (locale === 'ar' ? 'جاري الإرسال...' : 'Submitting...') : (locale === 'ar' ? 'إرسال البلاغ' : 'Submit Report')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default async function ChannelDetailPage({ params }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const { t } = useLanguage();
  const data = await getChannelData(params.id);

  if (!data) {
    notFound();
  }

  const { channel, similarChannels } = data;
  const category = channel.categories;
  const country = COUNTRIES.find(c => c.code === channel.country);
  const language = LANGUAGES.find(l => l.code === channel.language);
  const statusLabel = CHANNEL_STATUS_LABELS[channel.status];

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(channel.channel_url);
    toast({
      title: locale === 'ar' ? 'تم النسخ' : 'Copied',
      description: locale === 'ar' ? 'تم نسخ رابط القناة إلى الحافظة' : 'Channel link copied to clipboard',
      variant: 'success',
    });
  };

  const handleVisitClick = async () => {
    try {
      const admin = getAdminClient();
      await admin.rpc('increment_channel_click', { channel_uuid: channel.id });
    } catch (error) {
      console.error('Error incrementing click count:', error);
    }
  };

  return (
    <div className="flex flex-col">
      {/* Channel Header */}
      <section className="bg-gradient-to-b from-navy-900/95 via-navy-800/90 to-navy-900 pt-16 pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Channel Image */}
            <div className="lg:col-span-1">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted shadow-2xl">
                {channel.image_url ? (
                  <img
                    src={channel.image_url}
                    alt={channel.channel_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy-900 to-youtube-600">
                    <Youtube className="h-24 w-24 text-white/50" aria-hidden="true" />
                  </div>
                )}
                {channel.is_featured && (
                  <div className="absolute top-4 right-4">
                    <Badge className="badge-youtube gap-1 px-3 py-1">
                      <Heart className="h-3 w-3" aria-hidden="true" />
                      {locale === 'ar' ? 'مميزة' : 'Featured'}
                    </Badge>
                  </div>
                )}
              </div>
            </div>

            {/* Channel Info */}
            <div className="lg:col-span-3 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">{channel.channel_name}</h1>
                  <div className="flex flex-wrap items-center gap-3 text-navy-200/80">
                    {category && (
                      <Badge className="badge-primary gap-1">
                        <span className="text-[10px]">📁</span>
                        {locale === 'ar' ? category.name_ar : category.name_en}
                      </Badge>
                    )}
                    {country && (
                      <Badge className="badge bg-navy-700 text-navy-100 gap-1">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {locale === 'ar' ? country.name_ar : country.name_en}
                      </Badge>
                    )}
                    {language && (
                      <Badge className="badge bg-navy-700 text-navy-100 gap-1">
                        <Globe className="h-3 w-3" aria-hidden="true" />
                        {locale === 'ar' ? language.name_ar : language.name_en}
                      </Badge>
                    )}
                    <Badge className={`badge ${statusLabel.color.replace('dark:', '')}`}>
                      <Check className="h-3 w-3" aria-hidden="true" />
                      {locale === 'ar' ? statusLabel.ar : statusLabel.en}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
                  <Button
                    size="lg"
                    variant="youtube"
                    onClick={handleVisitClick}
                    className="w-full sm:w-auto"
                  >
                    <Youtube className="h-5 w-5 mr-2" aria-hidden="true" />
                    {locale === 'ar' ? 'زيارة القناة على يوتيوب' : 'Visit Channel on YouTube'}
                  </Button>
                  <Button size="lg" variant="outline" onClick={handleCopyLink} className="w-full sm:w-auto">
                    <Copy className="h-5 w-5 mr-2" aria-hidden="true" />
                    {locale === 'ar' ? 'نسخ الرابط' : 'Copy Link'}
                  </Button>
                  <ReportDialog channelId={channel.id} channelName={channel.channel_name} locale={locale} />
                </div>
              </div>

              {/* Description */}
              <div className="border-t border-navy-700 pt-6">
                <h2 className="text-lg font-semibold text-white mb-3">
                  {locale === 'ar' ? 'وصف القناة' : 'Channel Description'}
                </h2>
                <p className="text-navy-200/80 whitespace-pre-wrap">{channel.description}</p>
              </div>

              {/* Contact Info */}
              {(channel.email || channel.whatsapp || channel.facebook_url || channel.instagram_url || channel.twitter_url || channel.tiktok_url || channel.website_url) && (
                <div className="border-t border-navy-700 pt-6">
                  <h2 className="text-lg font-semibold text-white mb-4">
                    {locale === 'ar' ? 'معلومات التواصل' : 'Contact Information'}
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <ContactLink
                      icon={Mail}
                      label={locale === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                      value={channel.email}
                      href={channel.email ? `mailto:${channel.email}` : undefined}
                      locale={locale}
                    />
                    <ContactLink
                      icon={MessageCircle}
                      label={locale === 'ar' ? 'واتساب' : 'WhatsApp'}
                      value={channel.whatsapp}
                      href={channel.whatsapp ? `https://wa.me/${channel.whatsapp.replace(/\D/g, '')}` : undefined}
                      locale={locale}
                    />
                    <ContactLink
                      icon={Facebook}
                      label="Facebook"
                      value={channel.facebook_url}
                      href={channel.facebook_url}
                      locale={locale}
                    />
                    <ContactLink
                      icon={Instagram}
                      label="Instagram"
                      value={channel.instagram_url}
                      href={channel.instagram_url}
                      locale={locale}
                    />
                    <ContactLink
                      icon={Twitter}
                      label="Twitter / X"
                      value={channel.twitter_url}
                      href={channel.twitter_url}
                      locale={locale}
                    />
                    <ContactLink
                      icon={Share2}
                      label="TikTok"
                      value={channel.tiktok_url}
                      href={channel.tiktok_url}
                      locale={locale}
                    />
                    <ContactLink
                      icon={Globe}
                      label={locale === 'ar' ? 'الموقع الإلكتروني' : 'Website'}
                      value={channel.website_url}
                      href={channel.website_url}
                      locale={locale}
                    />
                  </div>
                </div>
              )}

              {/* Meta Info */}
              <div className="border-t border-navy-700 pt-6 text-sm text-navy-300 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-navy-400">{locale === 'ar' ? 'صاحب القناة:' : 'Channel Owner:'}</span>
                  <span>{channel.owner_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-navy-400">{locale === 'ar' ? 'تاريخ الإضافة:' : 'Added on:'}</span>
                  <span>{new Date(channel.created_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-navy-400">{locale === 'ar' ? 'المشاهدات:' : 'Views:'}</span>
                  <span>{channel.view_count.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-navy-400">{locale === 'ar' ? 'الزيارات:' : 'Visits:'}</span>
                  <span>{channel.click_count.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Similar Channels */}
      {similarChannels.length > 0 && (
        <section className="section bg-background" aria-labelledby="similar-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 id="similar-heading" className="section-title">
                {locale === 'ar' ? 'قنوات مشابهة' : 'Similar Channels'}
              </h2>
              <Link href={`/${locale}/channels?category=${category?.slug}`}>
                <Button variant="ghost" size="sm">
                  {locale === 'ar' ? 'عرض المزيد' : 'View More'}
                  <ArrowRight className="ml-2 h-4 w-4 rtl:-rotate-180" aria-hidden="true" />
                </Button>
              </Link>
            </div>

            <div className="channel-grid">
              {similarChannels.map((similarChannel) => (
                <ChannelCard key={similarChannel.id} channel={similarChannel} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

// ChannelCard component (reuse from channels page)
function ChannelCard({ channel, locale }: { channel: any; locale: 'ar' | 'en' }) {
  const category = channel.categories;
  const country = COUNTRIES.find(c => c.code === channel.country);
  const language = LANGUAGES.find(l => l.code === channel.language);

  return (
    <Card className="channel-card group h-full flex flex-col">
      <div className="relative aspect-video overflow-hidden bg-muted">
        {channel.image_url ? (
          <img src={channel.image_url} alt={channel.channel_name} className="channel-card-image" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy-900 to-youtube-600">
            <Youtube className="h-12 w-12 text-white/50" aria-hidden="true" />
          </div>
        )}
        {channel.is_featured && (
          <span className="absolute top-2 right-2 badge badge-youtube">
            <Heart className="h-3 w-3 mr-1" aria-hidden="true" />
            {locale === 'ar' ? 'مميزة' : 'Featured'}
          </span>
        )}
      </div>
      <CardContent className="flex-1 flex flex-col p-4 space-y-3">
        <h3 className="font-semibold text-foreground line-clamp-1">{channel.channel_name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 flex-1">{channel.description}</p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {category && <span className="badge badge-primary">{locale === 'ar' ? category.name_ar : category.name_en}</span>}
          {country && <span className="flex items-center gap-1"><span>{country.flag}</span>{locale === 'ar' ? country.name_ar : country.name_en}</span>}
          {language && <span className="flex items-center gap-1"><Globe className="h-3 w-3" aria-hidden="true" />{locale === 'ar' ? language.name_ar : language.name_en}</span>}
        </div>
        <div className="flex items-center justify-between pt-2 border-t">
          <span className="text-xs text-muted-foreground">{new Date(channel.created_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
          <Link href={channel.channel_url} target="_blank" rel="noopener noreferrer">
            <Button variant="youtube" size="sm" className="w-auto">
              <Youtube className="h-3 w-3 mr-1" aria-hidden="true" />
              {locale === 'ar' ? 'زيارة' : 'Visit'}
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

// Badge component
import { cn } from "@/lib/utils/helpers";

function Badge({ className, variant = "default", children, ...props }: {
  className?: string;
  variant?: "default" | "primary" | "success" | "warning" | "destructive" | "youtube";
  children: React.ReactNode;
}) {
  const variants = {
    default: "bg-secondary text-secondary-foreground",
    primary: "bg-primary/10 text-primary",
    success: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    warning: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    destructive: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    youtube: "bg-youtube-100 text-youtube-700 dark:bg-youtube-900/30 dark:text-youtube-400",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}