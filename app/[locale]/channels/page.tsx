import * as React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { Youtube, Search, Filter, X, ChevronLeft, ChevronRight, Globe, MapPin, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/components/providers/language-provider";
import { getAdminClient } from "@/lib/supabase/admin";
import { COUNTRIES, LANGUAGES, SORT_OPTIONS, CATEGORY_ICONS } from "@/lib/constants";
import { DEFAULT_SEO } from "@/lib/constants";

interface PageProps {
  params: { locale: string };
  searchParams: {
    search?: string;
    category?: string;
    country?: string;
    language?: string;
    sort?: string;
    page?: string;
    featured?: string;
  };
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  const search = searchParams.search || '';
  const category = searchParams.category || '';

  let title = locale === 'ar' ? 'استكشف القنوات' : 'Explore Channels';
  if (search) title = `${search} - ${title}`;
  if (category) title = `${category} - ${title}`;

  return {
    title,
    description: locale === 'ar'
      ? 'اكتشف قنوات يوتيوب جديدة في مختلف المجالات. ابحث وصنف حسب التصنيف والدولة واللغة.'
      : 'Discover new YouTube channels across various categories. Search and filter by category, country, and language.',
    openGraph: {
      title,
      description: locale === 'ar'
        ? 'اكتشف قنوات يوتيوب جديدة في مختلف المجالات.'
        : 'Discover new YouTube channels across various categories.',
    },
  };
}

const PER_PAGE = 12;

async function getChannelsData(searchParams: PageProps['searchParams']) {
  try {
    const admin = getAdminClient();

    const page = parseInt(searchParams.page || '1', 10);
    const search = searchParams.search || '';
    const category = searchParams.category || '';
    const country = searchParams.country || '';
    const language = searchParams.language || '';
    const sort = searchParams.sort || 'newest';
    const featured = searchParams.featured === 'true';

    const from = (page - 1) * PER_PAGE;
    const to = from + PER_PAGE - 1;

    let query = admin
      .from('channels')
      .select(`
        *,
        categories (id, name_ar, name_en, slug)
      `, { count: 'exact' })
      .eq('status', 'approved');

    if (featured) {
      query = query.eq('is_featured', true);
    }

    if (search) {
      query = query.or(`channel_name.ilike.%${search}%,description.ilike.%${search}%,owner_name.ilike.%${search}%`);
    }

    if (category) {
      query = query.eq('categories.slug', category);
    }

    if (country) {
      query = query.eq('country', country);
    }

    if (language) {
      query = query.eq('language', language);
    }

    // Apply sorting
    switch (sort) {
      case 'oldest':
        query = query.order('created_at', { ascending: true });
        break;
      case 'az':
        query = query.order('channel_name', { ascending: true });
        break;
      case 'za':
        query = query.order('channel_name', { ascending: false });
        break;
      case 'featured':
        query = query.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
        break;
      default: // newest
        query = query.order('created_at', { ascending: false });
    }

    query = query.range(from, to);

    const { data: channels, error, count } = await query;

    if (error) throw error;

    // Get categories for filter
    const { data: categories } = await admin
      .from('categories')
      .select('id, name_ar, name_en, slug')
      .eq('is_active', true)
      .order('display_order');

    return {
      channels: channels || [],
      totalCount: count || 0,
      totalPages: Math.ceil((count || 0) / PER_PAGE),
      currentPage: page,
      categories: categories || [],
    };
  } catch (error) {
    console.error('Error fetching channels:', error);
    return {
      channels: [],
      totalCount: 0,
      totalPages: 0,
      currentPage: 1,
      categories: [],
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
            <span className="flex items-center gap-1">
              <span className="h-3 w-3">⭐</span>
              {locale === 'ar' ? 'مميزة' : 'Featured'}
            </span>
          </span>
        )}
      </div>
      <CardContent className="flex-1 flex flex-col p-4 space-y-3">
        <h3 className="font-semibold text-foreground line-clamp-1">{channel.channel_name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 flex-1">{channel.description}</p>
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
            {new Date(channel.created_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
              year: 'numeric', month: 'short', day: 'numeric'
            })}
          </span>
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

function ChannelSkeleton() {
  return (
    <Card className="channel-card h-full flex flex-col">
      <Skeleton className="aspect-video w-full" />
      <CardContent className="flex-1 flex flex-col p-4 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-20" />
        </div>
        <Skeleton className="h-8 w-24 mt-auto" />
      </CardContent>
    </Card>
  );
}

export default async function ChannelsPage({ params, searchParams }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const { t } = useLanguage();
  const data = await getChannelsData(searchParams);

  const currentPage = data.currentPage;
  const totalPages = data.totalPages;
  const hasNextPage = currentPage < totalPages;
  const hasPrevPage = currentPage > 1;

  // Build base URL for pagination
  const baseParams = new URLSearchParams();
  if (searchParams.search) baseParams.set('search', searchParams.search);
  if (searchParams.category) baseParams.set('category', searchParams.category);
  if (searchParams.country) baseParams.set('country', searchParams.country);
  if (searchParams.language) baseParams.set('language', searchParams.language);
  if (searchParams.sort) baseParams.set('sort', searchParams.sort);
  if (searchParams.featured) baseParams.set('featured', searchParams.featured);

  const buildPageUrl = (page: number) => {
    const params = new URLSearchParams(baseParams);
    params.set('page', page.toString());
    return `/${locale}/channels?${params.toString()}`;
  };

  return (
    <div className="flex flex-col">
      {/* Page Header */}
      <section className="bg-muted/30 py-12 sm:py-16" aria-labelledby="channels-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 id="channels-heading" className="page-title">
              {locale === 'ar' ? 'استكشف القنوات' : 'Explore Channels'}
            </h1>
            <p className="page-subtitle">
              {locale === 'ar'
                ? 'اكتشف قنوات يوتيوب جديدة في مختلف المجالات. استخدم البحث والفلاتر للعثور على ما يناسبك.'
                : 'Discover new YouTube channels across various categories. Use search and filters to find what you\'re looking for.'
              }
            </p>
          </div>

          {/* Search & Filters */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 items-stretch">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground rtl:left-auto rtl:right-3" aria-hidden="true" />
              <Link href={`/${locale}/channels`} className="block">
                <Input
                  type="search"
                  placeholder={t('channels.search_placeholder')}
                  value={searchParams.search || ''}
                  className="pl-10 pr-4 rtl:pl-4 rtl:pr-10"
                  aria-label={t('channels.search_placeholder')}
                />
              </Link>
            </div>

            <div className="flex flex-wrap gap-2">
              <Select value={searchParams.category || ''} onValueChange={(value) => {
                const params = new URLSearchParams(baseParams);
                if (value) params.set('category', value);
                else params.delete('category');
                params.delete('page');
                window.location.href = `/${locale}/channels?${params.toString()}`;
              }}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder={t('channels.filter_category')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t('common.all')}</SelectItem>
                  {data.categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.slug}>
                      {locale === 'ar' ? cat.name_ar : cat.name_en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={searchParams.country || ''} onValueChange={(value) => {
                const params = new URLSearchParams(baseParams);
                if (value) params.set('country', value);
                else params.delete('country');
                params.delete('page');
                window.location.href = `/${locale}/channels?${params.toString()}`;
              }}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={t('channels.filter_country')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t('common.all')}</SelectItem>
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.flag} {locale === 'ar' ? c.name_ar : c.name_en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={searchParams.language || ''} onValueChange={(value) => {
                const params = new URLSearchParams(baseParams);
                if (value) params.set('language', value);
                else params.delete('language');
                params.delete('page');
                window.location.href = `/${locale}/channels?${params.toString()}`;
              }}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={t('channels.filter_language')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t('common.all')}</SelectItem>
                  {LANGUAGES.map((l) => (
                    <SelectItem key={l.code} value={l.code}>
                      {locale === 'ar' ? l.name_ar : l.name_en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={searchParams.sort || 'newest'} onValueChange={(value) => {
                const params = new URLSearchParams(baseParams);
                params.set('sort', value);
                params.delete('page');
                window.location.href = `/${locale}/channels?${params.toString()}`;
              }}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={t('channels.sort_newest')} />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {locale === 'ar' ? opt.label_ar : opt.label_en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {(searchParams.search || searchParams.category || searchParams.country || searchParams.language) && (
                <Link
                  href={`/${locale}/channels`}
                  className="btn-secondary flex items-center gap-2 px-4"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  {t('common.clear')}
                </Link>
              )}
            </div>
          </div>

          {/* Results Count */}
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {t('channels.showing')} {data.totalCount} {t('channels.results')}
            </p>
            {searchParams.featured && (
              <span className="badge badge-youtube">
                {locale === 'ar' ? 'عرض المميزة فقط' : 'Featured Only'}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Channels Grid */}
      <section className="section bg-background" aria-label={t('channels.title')}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {data.channels.length > 0 ? (
            <>
              <div className="channel-grid" role="list">
                {data.channels.map((channel) => (
                  <ChannelCard key={channel.id} channel={channel} locale={locale} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    baseUrl={buildPageUrl}
                    locale={locale}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <Search className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" aria-hidden="true" />
              <h2 className="text-xl font-semibold text-foreground mb-2">
                {t('channels.no_results')}
              </h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                {t('channels.no_results_desc')}
              </p>
              <Link href={`/${locale}/channels`}>
                <Button variant="outline">
                  <X className="h-4 w-4 mr-2" aria-hidden="true" />
                  {t('common.clear')}
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-navy-900" aria-labelledby="cta-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 id="cta-heading" className="text-3xl font-bold text-white mb-4">
            {locale === 'ar' ? 'لم تجد قناتك المفضلة؟' : 'Can\'t find your favorite channel?'}
          </h2>
          <p className="text-navy-200 mb-6 max-w-2xl mx-auto">
            {locale === 'ar'
              ? 'ساعد مجتمع صناع المحتوى بإضافة القناة إلى دليلنا المجاني'
              : 'Help the creator community by adding the channel to our free directory'
            }
          </p>
          <Link href={`/${locale}/add-channel`}>
            <Button size="xl" variant="youtube">
              <Youtube className="h-5 w-5 mr-2" aria-hidden="true" />
              {locale === 'ar' ? 'أضف القناة الآن' : 'Add Channel Now'}
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

// Pagination Component
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: (page: number) => string;
  locale: 'ar' | 'en';
}

function Pagination({ currentPage, totalPages, baseUrl, locale }: PaginationProps) {
  const pages = [];
  const showPages = 5;
  let start = Math.max(1, currentPage - Math.floor(showPages / 2));
  let end = Math.min(totalPages, start + showPages - 1);

  if (end - start + 1 < showPages) {
    start = Math.max(1, end - showPages + 1);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return (
    <nav className="flex items-center gap-2" aria-label="Pagination">
      <Link
        href={baseUrl(currentPage - 1)}
        className={`btn-secondary px-3 py-2 ${!hasPrevPage ? 'opacity-50 pointer-events-none' : ''}`}
        aria-label={locale === 'ar' ? 'الصفحة السابقة' : 'Previous page'}
        aria-disabled={!hasPrevPage}
      >
        <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
      </Link>

      {start > 1 && (
        <>
          <Link href={baseUrl(1)} className="btn-secondary px-3 py-2">1</Link>
          {start > 2 && <span className="px-2 text-muted-foreground">...</span>}
        </>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          href={baseUrl(page)}
          className={`btn-secondary px-3 py-2 ${page === currentPage ? 'bg-primary text-primary-foreground' : ''}`}
          aria-label={`${locale === 'ar' ? 'صفحة' : 'Page'} ${page}`}
          aria-current={page === currentPage ? 'page' : undefined}
        >
          {page}
        </Link>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="px-2 text-muted-foreground">...</span>}
          <Link href={baseUrl(totalPages)} className="btn-secondary px-3 py-2">{totalPages}</Link>
        </>
      )}

      <Link
        href={baseUrl(currentPage + 1)}
        className={`btn-secondary px-3 py-2 ${!hasNextPage ? 'opacity-50 pointer-events-none' : ''}`}
        aria-label={locale === 'ar' ? 'الصفحة التالية' : 'Next page'}
        aria-disabled={!hasNextPage}
      >
        <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
      </Link>
    </nav>
  );
}

// Need to import hasPrevPage and hasNextPage
const hasPrevPage = currentPage > 1;
const hasNextPage = currentPage < totalPages;