import * as React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { Youtube, Play, Users, Globe, ArrowRight, CheckCircle, Sparkles, Clock, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/components/providers/language-provider";
import { getAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_SEO } from "@/lib/constants";
import { COUNTRIES, LANGUAGES } from "@/lib/constants";

interface PageProps {
  params: { locale: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? DEFAULT_SEO.title_ar : DEFAULT_SEO.title_en,
    description: locale === 'ar' ? DEFAULT_SEO.description_ar : DEFAULT_SEO.description_en,
    openGraph: {
      title: locale === 'ar' ? DEFAULT_SEO.title_ar : DEFAULT_SEO.title_en,
      description: locale === 'ar' ? DEFAULT_SEO.description_ar : DEFAULT_SEO.description_en,
      images: [DEFAULT_SEO.og_image],
    },
  };
}

// Server component to fetch stats
async function getHomeStats() {
  try {
    const admin = getAdminClient();

    const { count: totalChannels } = await admin
      .from('channels')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'approved');

    const { count: totalCategories } = await admin
      .from('categories')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    const { count: totalCountries } = await admin
      .from('channels')
      .select('country', { count: 'exact', head: true })
      .eq('status', 'approved');

    const firstDayOfMonth = new Date();
    firstDayOfMonth.setDate(1);
    firstDayOfMonth.setHours(0, 0, 0, 0);

    const { count: newThisMonth } = await admin
      .from('channels')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'approved')
      .gte('created_at', firstDayOfMonth.toISOString());

    // Get featured channels
    const { data: featuredChannels } = await admin
      .from('channels')
      .select(`
        *,
        categories (name_ar, name_en, slug)
      `)
      .eq('status', 'approved')
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(6);

    // Get latest channels
    const { data: latestChannels } = await admin
      .from('channels')
      .select(`
        *,
        categories (name_ar, name_en, slug)
      `)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(8);

    // Get FAQ
    const { data: faqs } = await admin
      .from('faq')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .limit(8);

    return {
      stats: {
        totalChannels: totalChannels || 0,
        totalCategories: totalCategories || 0,
        totalCountries: totalCountries || 0,
        newThisMonth: newThisMonth || 0,
      },
      featuredChannels: featuredChannels || [],
      latestChannels: latestChannels || [],
      faqs: faqs || [],
    };
  } catch (error) {
    console.error('Error fetching home stats:', error);
    return {
      stats: { totalChannels: 0, totalCategories: 0, totalCountries: 0, newThisMonth: 0 },
      featuredChannels: [],
      latestChannels: [],
      faqs: [],
    };
  }
}

function ChannelCard({ channel, locale }: { channel: any; locale: 'ar' | 'en' }) {
  const category = channel.categories;
  const country = COUNTRIES.find(c => c.code === channel.country);
  const language = LANGUAGES.find(l => l.code === channel.language);

  return (
    <Card className="channel-card group h-full flex flex-col">
      <div className="relative aspect-video overflow-hidden bg-muted">
        {channel.image_url ? (
          <img
            src={channel.image_url}
            alt={channel.channel_name}
            className="channel-card-image"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy-900 to-youtube-600">
            <Youtube className="h-12 w-12 text-white/50" aria-hidden="true" />
          </div>
        )}
        {channel.is_featured && (
          <span className="absolute top-2 right-2 badge badge-youtube">
            <Sparkles className="h-3 w-3 mr-1" aria-hidden="true" />
            {locale === 'ar' ? 'مميزة' : 'Featured'}
          </span>
        )}
      </div>
      <CardContent className="flex-1 flex flex-col p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-foreground line-clamp-1 flex-1 min-w-0">
            {channel.channel_name}
          </h3>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
          {channel.description}
        </p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {category && (
            <span className="badge badge-primary">
              {locale === 'ar' ? category.name_ar : category.name_en}
            </span>
          )}
          {country && (
            <span className="flex items-center gap-1">
              <span>{country.flag}</span>
              {locale === 'ar' ? country.name_ar : country.name_en}
            </span>
          )}
          {language && (
            <span className="flex items-center gap-1">
              <Globe className="h-3 w-3" aria-hidden="true" />
              {locale === 'ar' ? language.name_ar : language.name_en}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between pt-2 border-t">
          <span className="text-xs text-muted-foreground">
            <Clock className="h-3 w-3 inline mr-1" aria-hidden="true" />
            {new Date(channel.created_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </span>
          <Link href={channel.channel_url} target="_blank" rel="noopener noreferrer">
            <Button variant="youtube" size="sm" className="w-auto">
              <Play className="h-3 w-3 mr-1" aria-hidden="true" />
              {locale === 'ar' ? 'زيارة' : 'Visit'}
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function StatsCard({ icon: Icon, value, label, change, changeType }: {
  icon: React.ComponentType<{ className?: string }>;
  value: string | number;
  label: string;
  change?: string;
  changeType?: 'increase' | 'decrease' | 'neutral';
}) {
  return (
    <Card className="text-center">
      <CardContent className="py-6">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Icon className="h-8 w-8 text-primary" aria-hidden="true" />
        </div>
        <div className="text-3xl sm:text-4xl font-bold text-foreground">
          {value}
        </div>
        <p className="text-sm text-muted-foreground mt-1">{label}</p>
        {change && (
          <p className={`mt-2 text-sm flex items-center justify-center gap-1 ${
            changeType === 'increase' ? 'text-green-600' :
            changeType === 'decrease' ? 'text-red-600' : 'text-muted-foreground'
          }`}>
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            {change}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function HowItWorksStep({ step, title, description, icon: Icon }: {
  step: number;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card className="text-center h-full">
      <CardContent className="py-8 px-6">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </div>
        <div className="mb-3 flex items-center justify-center gap-2">
          <span className="text-2xl font-bold text-primary">{step}</span>
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        </div>
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function FAQItem({ question, answer, index }: { question: string; answer: string; index: number }) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="border-b last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full py-4 flex items-center justify-between text-left rtl:text-right focus:outline-none"
        aria-expanded={open}
        aria-controls={`faq-answer-${index}`}
      >
        <span className="font-medium text-foreground pr-4">{question}</span>
        <CheckCircle
          className={`h-5 w-5 text-muted-foreground flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      <div
        id={`faq-answer-${index}`}
        className={`overflow-hidden transition-all duration-300 ${open ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <p className="pb-4 text-muted-foreground">{answer}</p>
      </div>
    </div>
  );
}

export default async function HomePage({ params }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const { t } = useLanguage();
  const data = await getHomeStats();

  const stats = [
    { icon: Users, value: data.stats.totalChannels.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US'), label: t('hero.stats_channels') },
    { icon: Globe, value: data.stats.totalCategories, label: t('hero.stats_categories') },
    { icon: Sparkles, value: data.stats.totalCountries, label: t('hero.stats_countries') },
    { icon: TrendingUp, value: data.stats.newThisMonth, label: t('hero.stats_new') },
  ];

  const howItWorksSteps = [
    { step: 1, title: locale === 'ar' ? 'أضف قناتك' : 'Add Your Channel', description: locale === 'ar' ? 'املأ النموذج البسيط ببيانات قناتك' : 'Fill the simple form with your channel data', icon: Youtube },
    { step: 2, title: locale === 'ar' ? 'المراجعة' : 'Review', description: locale === 'ar' ? 'فريقنا يراجع القناة للتأكد من جودتها' : 'Our team reviews the channel for quality', icon: CheckCircle },
    { step: 3, title: locale === 'ar' ? 'الظهور' : 'Get Discovered', description: locale === 'ar' ? 'تظهر قناتك في الدليل ويزورها المهتمون' : 'Your channel appears in the directory for discovery', icon: Sparkles },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-b from-navy-900/95 via-navy-800/90 to-navy-900 pt-16">
        <div className="absolute inset-0 bg-[url('/patterns/grid.svg')] opacity-5" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-900/50 to-transparent" aria-hidden="true" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full bg-youtube-500/10 px-4 py-1.5 text-sm font-medium text-youtube-400 mb-6 animate-fade-in">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'ar' ? 'منصة مجانية 100%' : '100% Free Platform'}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-6 animate-slide-up">
              {locale === 'ar'
                ? 'اكتشف قنوات يوتيوب جديدة وعرّف العالم بقناتك'
                : 'Discover New YouTube Channels & Showcase Yours to the World'
              }
            </h1>

            <p className="text-lg sm:text-xl text-navy-100/80 max-w-2xl mx-auto mb-10 animate-slide-up stagger-1">
              {locale === 'ar'
                ? 'منصة مجانية تجمع صناع المحتوى وتساعدك على اكتشاف القنوات الجديدة والوصول إلى جمهور مهتم بمحتواك.'
                : 'A free platform bringing content creators together to help you discover new channels and reach an audience interested in your content.'
              }
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up stagger-2">
              <Link href={`/${locale}/channels`}>
                <Button size="xl" variant="youtube" className="w-full sm:w-auto">
                  <span className="flex items-center gap-2">
                    <Play className="h-5 w-5" aria-hidden="true" />
                    {locale === 'ar' ? 'اكتشف القنوات' : 'Explore Channels'}
                  </span>
                </Button>
              </Link>
              <Link href={`/${locale}/add-channel`}>
                <Button size="xl" variant="outline" className="w-full sm:w-auto bg-transparent border-white/20 text-white hover:bg-white/10">
                  <span className="flex items-center gap-2">
                    <Youtube className="h-5 w-5" aria-hidden="true" />
                    {locale === 'ar' ? 'أضف قناتك مجانًا' : 'Add Your Channel Free'}
                  </span>
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 animate-slide-up stagger-3">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <stat.icon className="h-8 w-8 text-youtube-400" aria-hidden="true" />
                  </div>
                  <div className="text-3xl sm:text-4xl font-bold text-white">{stat.value}</div>
                  <p className="text-navy-200/80 text-sm">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ArrowRight className="h-6 w-6 text-navy-300 rotate-90 rtl:-rotate-90" aria-hidden="true" />
        </div>
      </section>

      {/* Stats Section */}
      <section className="section bg-background" aria-labelledby="stats-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <StatsCard
                key={index}
                icon={stat.icon}
                value={stat.value}
                label={stat.label}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section bg-muted/30" aria-labelledby="how-it-works-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="section-header">
            <h2 id="how-it-works-heading" className="section-title">
              {locale === 'ar' ? 'كيف تعمل المنصة' : 'How It Works'}
            </h2>
            <p className="section-description">
              {locale === 'ar'
                ? 'ثلاث خطوات بسيطة للانضمام لاكتشاف القنوات وعرض قناتك'
                : 'Three simple steps to join and start discovering channels and showcasing yours'
              }
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {howItWorksSteps.map((step, index) => (
              <HowItWorksStep
                key={index}
                step={step.step}
                title={step.title}
                description={step.description}
                icon={step.icon}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Channels */}
      {data.featuredChannels.length > 0 && (
        <section className="section bg-background" aria-labelledby="featured-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 id="featured-heading" className="section-title">
                  {locale === 'ar' ? 'قنوات مميزة' : 'Featured Channels'}
                </h2>
                <p className="section-description">
                  {locale === 'ar' ? 'قنوات مختارة بعناية لتنوع محتواها وجودته' : 'Carefully selected channels for content diversity and quality'}
                </p>
              </div>
              <Link href={`/${locale}/channels?featured=true`}>
                <Button variant="ghost" size="sm">
                  {locale === 'ar' ? 'عرض الكل' : 'View All'}
                  <ArrowRight className="ml-2 h-4 w-4 rtl:-rotate-180" aria-hidden="true" />
                </Button>
              </Link>
            </div>

            <div className="channel-grid">
              {data.featuredChannels.map((channel, index) => (
                <ChannelCard key={channel.id} channel={channel} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Channels */}
      {data.latestChannels.length > 0 && (
        <section className="section bg-muted/30" aria-labelledby="latest-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 id="latest-heading" className="section-title">
                  {locale === 'ar' ? 'أحدث القنوات' : 'Latest Channels'}
                </h2>
                <p className="section-description">
                  {locale === 'ar' ? 'اكتشف أحدث القنوات المضافة إلى منصتنا' : 'Discover the latest channels added to our platform'}
                </p>
              </div>
              <Link href={`/${locale}/channels`}>
                <Button variant="ghost" size="sm">
                  {locale === 'ar' ? 'عرض الكل' : 'View All'}
                  <ArrowRight className="ml-2 h-4 w-4 rtl:-rotate-180" aria-hidden="true" />
                </Button>
              </Link>
            </div>

            <div className="channel-grid">
              {data.latestChannels.map((channel, index) => (
                <ChannelCard key={channel.id} channel={channel} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="section bg-navy-900" aria-labelledby="cta-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Card className="bg-navy-800 border-navy-700 text-white max-w-3xl mx-auto text-center">
            <CardContent className="py-12 px-6 sm:py-16 sm:px-12">
              <div className="mb-6">
                <Youtube className="h-16 w-16 mx-auto text-youtube-400 mb-4" aria-hidden="true" />
                <h2 id="cta-heading" className="text-3xl sm:text-4xl font-bold">
                  {locale === 'ar' ? 'هل لديك قناة يوتيوب؟' : 'Got a YouTube Channel?'}
                </h2>
                <p className="mt-4 text-navy-200 text-lg">
                  {locale === 'ar'
                    ? 'انضم لآلاف صناع المحتوى وابدأ بالوصول لجمهور جديد اليوم'
                    : 'Join thousands of creators and start reaching new audiences today'
                  }
                </p>
              </div>
              <Link href={`/${locale}/add-channel`}>
                <Button size="xl" variant="youtube" className="w-full sm:w-auto">
                  <span className="flex items-center gap-2">
                    <Youtube className="h-5 w-5" aria-hidden="true" />
                    {locale === 'ar' ? 'أضف قناتك مجانًا' : 'Add Your Channel Free'}
                  </span>
                </Button>
              </Link>
              <p className="mt-4 text-sm text-navy-400">
                {locale === 'ar' ? 'لا يتطلب تسجيل دخول • مراجعة خلال 24-48 ساعة • مجاني بالكامل' : 'No login required • Review within 24-48 hours • Completely free'}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ Section */}
      {data.faqs.length > 0 && (
        <section className="section bg-background" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="section-header">
              <h2 id="faq-heading" className="section-title">
                {locale === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
              </h2>
              <p className="section-description">
                {locale === 'ar' ? 'إجابات سريعة لأكثر الأسئلة تكراراً' : 'Quick answers to the most common questions'}
              </p>
            </div>

            <div className="max-w-3xl mx-auto space-y-0">
              {data.faqs.map((faq, index) => (
                <FAQItem
                  key={faq.id}
                  question={locale === 'ar' ? faq.question_ar : faq.question_en}
                  answer={locale === 'ar' ? faq.answer_ar : faq.answer_en}
                  index={index}
                />
              ))}
            </div>

            <div className="text-center mt-8">
              <Link href={`/${locale}/faq`}>
                <Button variant="outline">
                  {locale === 'ar' ? 'عرض جميع الأسئلة' : 'View All Questions'}
                  <ArrowRight className="ml-2 h-4 w-4 rtl:-rotate-180" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}