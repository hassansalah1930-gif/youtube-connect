import { Metadata } from "next";
import Link from "next/link";
import { Tv, Search, Filter, ChevronLeft, ChevronRight, Check, X, Eye, Edit, Loader2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { getAdminClient } from "@/lib/supabase/admin";
import { COUNTRIES, LANGUAGES, CHANNEL_STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils/helpers";

interface PageProps {
  params: { locale: string };
  searchParams: {
    page?: string;
    search?: string;
  };
}

const PER_PAGE = 20;

async function getPendingChannels(searchParams: PageProps['searchParams']) {
  try {
    const admin = getAdminClient();

    const page = parseInt(searchParams.page || '1', 10);
    const search = searchParams.search || '';

    const from = (page - 1) * PER_PAGE;
    const to = from + PER_PAGE - 1;

    let query = admin
      .from('channels')
      .select(`
        *,
        categories (id, name_ar, name_en, slug)
      `, { count: 'exact' })
      .eq('status', 'pending');

    if (search) {
      query = query.or(`channel_name.ilike.%${search}%,description.ilike.%${search}%,owner_name.ilike.%${search}%`);
    }

    query = query.order('created_at', { ascending: true }).range(from, to); // Oldest first for review queue

    const { data: channels, error, count } = await query;

    if (error) throw error;

    return {
      channels: channels || [],
      totalCount: count || 0,
      totalPages: Math.ceil((count || 0) / PER_PAGE),
      currentPage: page,
    };
  } catch (error) {
    console.error('Error fetching pending channels:', error);
    return {
      channels: [],
      totalCount: 0,
      totalPages: 0,
      currentPage: 1,
    };
  }
}

function ChannelRow({ channel, locale, onAction, loadingIds }: { channel: any; locale: 'ar' | 'en'; onAction: (action: string, id: string, data?: any) => void; loadingIds: Set<string> }) {
  const category = channel.categories;
  const country = COUNTRIES.find(c => c.code === channel.country);
  const language = LANGUAGES.find(l => l.code === channel.language);
  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;
  const isLoading = loadingIds.has(channel.id);

  return (
    <TableRow className="hover:bg-muted/50">
      <TableCell className="w-20">
        {channel.image_url ? (
          <img src={channel.image_url} alt="" className="w-16 h-9 rounded object-cover" />
        ) : (
          <div className="w-16 h-9 rounded bg-gradient-to-br from-navy-900 to-youtube-600 flex items-center justify-center">
            <Tv className="h-4 w-4 text-white/50" />
          </div>
        )}
      </TableCell>
      <TableCell>
        <div>
          <p className="font-medium text-foreground">{channel.channel_name}</p>
          <p className="text-sm text-muted-foreground truncate max-w-xs">{channel.description}</p>
          <div className="flex flex-wrap gap-2 mt-2 text-xs text-muted-foreground">
            {category && <Badge variant="secondary" className="gap-1">{locale === 'ar' ? category.name_ar : category.name_en}</Badge>}
            {country && <span className="flex items-center gap-1"><span>{country.flag}</span>{locale === 'ar' ? country.name_ar : country.name_en}</span>}
            {language && <span className="flex items-center gap-1">{locale === 'ar' ? language.name_ar : language.name_en}</span>}
            <span>👤 {channel.owner_name}</span>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        <a href={channel.channel_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm truncate block max-w-xs">
          {channel.channel_url}
        </a>
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">
        {new Date(channel.created_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
          year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        })}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1 text-green-600 hover:bg-green-50"
            onClick={() => !isLoading && onAction('approve', channel.id)}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            <span className="hidden sm:inline">{t('موافقة', 'Approve')}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1 text-red-600 hover:bg-red-50"
            onClick={() => !isLoading && onAction('reject', channel.id)}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
            <span className="hidden sm:inline">{t('رفض', 'Reject')}</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onAction('view', channel.id)}
            className="h-8 w-8"
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

function Pagination({ currentPage, totalPages, baseUrl, locale }: { currentPage: number; totalPages: number; baseUrl: (page: number) => string; locale: 'ar' | 'en' }) {
  if (totalPages <= 1) return null;

  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;
  const showPages = 5;
  let start = Math.max(1, currentPage - Math.floor(showPages / 2));
  let end = Math.min(totalPages, start + showPages - 1);

  if (end - start + 1 < showPages) {
    start = Math.max(1, end - showPages + 1);
  }

  const pages: (number | string)[] = [];
  if (start > 1) {
    pages.push(1);
    if (start > 2) pages.push('...');
  }
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < totalPages) {
    if (end < totalPages - 1) pages.push('...');
    pages.push(totalPages);
  }

  const hasPrevPage = currentPage > 1;
  const hasNextPage = currentPage < totalPages;

  return (
    <nav className="flex items-center justify-center gap-1" aria-label={t('ترقيم الصفحات', 'Pagination')}>
      <Link
        href={baseUrl(currentPage - 1)}
        className={`btn-secondary p-2 rounded-lg ${!hasPrevPage ? 'opacity-50 pointer-events-none' : ''}`}
        aria-label={t('الصفحة السابقة', 'Previous page')}
        aria-disabled={!hasPrevPage}
      >
        <ChevronRight className={cn("h-4 w-4", locale === 'ar' ? 'rotate-180' : '')} />
      </Link>
      {pages.map((page, index) =>
        page === '...' ? (
          <span key={`ellipsis-${index}`} className="px-2 text-muted-foreground">...</span>
        ) : (
          <Link
            key={page}
            href={baseUrl(page as number)}
            className={`btn-secondary px-3 py-2 rounded-lg min-w-[40px] text-center ${page === currentPage ? 'bg-primary text-primary-foreground' : ''}`}
            aria-label={`${t('صفحة', 'Page')} ${page}`}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </Link>
        )
      )}
      <Link
        href={baseUrl(currentPage + 1)}
        className={`btn-secondary p-2 rounded-lg ${!hasNextPage ? 'opacity-50 pointer-events-none' : ''}`}
        aria-label={t('الصفحة التالية', 'Next page')}
        aria-disabled={!hasNextPage}
      >
        <ChevronLeft className={cn("h-4 w-4", locale === 'ar' ? 'rotate-180' : '')} />
      </Link>
    </nav>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? 'القنوات المعلقة - YouTube Connect' : 'Pending Channels - YouTube Connect',
    robots: 'noindex, nofollow',
  };
}

export default async function AdminPendingChannelsPage({ params, searchParams }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const ADMIN_SECRET_PATH = process.env.ADMIN_SECRET_PATH || "admin-panel-x7k9m2";
  const data = await getPendingChannels(searchParams);

  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;
  const currentPage = data.currentPage;
  const totalPages = data.totalPages;

  const baseParams = new URLSearchParams();
  if (searchParams.search) baseParams.set('search', searchParams.search);

  const buildPageUrl = (page: number) => {
    const params = new URLSearchParams(baseParams);
    params.set('page', page.toString());
    return `/${locale}/${ADMIN_SECRET_PATH}/channels/pending?${params.toString()}`;
  };

  const [loadingIds, setLoadingIds] = React.useState<Set<string>>(new Set());

  const handleAction = async (action: string, id: string, extraData?: any) => {
    setLoadingIds(prev => new Set(prev).add(id));
    try {
      let url = `/${locale}/${ADMIN_SECRET_PATH}/api/admin/channels/${id}/${action}`;
      let body = extraData;

      if (action === 'reject') {
        const reason = prompt(t('أدخل سبب الرفض:', 'Enter rejection reason:'));
        if (!reason) {
          setLoadingIds(prev => { const n = new Set(prev); n.delete(id); return n; });
          return;
        }
        body = { reason };
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        window.location.reload();
      } else {
        const error = await response.json();
        alert(error.error || t('فشل في تنفيذ الإجراء', 'Action failed'));
      }
    } catch (error) {
      console.error('Action error:', error);
      alert(t('حدث خطأ', 'An error occurred'));
    } finally {
      setLoadingIds(prev => { const n = new Set(prev); n.delete(id); return n; });
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t('القنوات قيد المراجعة', 'Pending Review Channels')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('مراجعة طلبات إضافة القنوات الجديدة', 'Review new channel submission requests')}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/${locale}/${ADMIN_SECRET_PATH}/channels`}>
            <Button variant="outline" size="sm">
              <Tv className="h-4 w-4 mr-2" />
              {t('جميع القنوات', 'All Channels')}
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <span>{t('إجمالي القنوات المعلقة:', 'Total pending:')} <strong className="text-foreground">{data.totalCount}</strong></span>
        <span className="text-yellow-600 font-medium">⏳ {t('الأقدم أولاً', 'Oldest first')}</span>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <form className="flex gap-4" onSubmit={(e) => e.preventDefault()}>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground rtl:left-auto rtl:right-3" />
              <Input
                type="search"
                placeholder={t('ابحث بالاسم، الوصف، أو المالك...', 'Search by name, description, or owner...')}
                value={searchParams.search || ''}
                onChange={(e) => {
                  const params = new URLSearchParams(baseParams);
                  if (e.target.value) params.set('search', e.target.value);
                  else params.delete('search');
                  params.delete('page');
                  window.location.href = `/${locale}/${ADMIN_SECRET_PATH}/channels/pending?${params.toString()}`;
                }}
                className="pl-10 rtl:pl-4 rtl:pr-10"
              />
            </div>
            {(searchParams.search) && (
              <Link
                href={`/${locale}/${ADMIN_SECRET_PATH}/channels/pending`}
                className="btn-secondary flex items-center gap-2 px-4 h-10"
              >
                <Filter className="h-4 w-4" />
                {t('مسح البحث', 'Clear Search')}
              </Link>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Channels Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{t('القنوات المعلقة', 'Pending Channels')}</CardTitle>
            <span className="text-sm text-muted-foreground">
              {data.totalCount} {t('قناة', 'channel(s)')}
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {data.channels.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('الصورة', 'Image')}</TableHead>
                    <TableHead>{t('معلومات القناة', 'Channel Info')}</TableHead>
                    <TableHead className="hidden md:table-cell">{t('رابط يوتيوب', 'YouTube URL')}</TableHead>
                    <TableHead>{t('تاريخ الإضافة', 'Submitted')}</TableHead>
                    <TableHead className="text-right">{t('إجراءات', 'Actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.channels.map((channel) => (
                    <ChannelRow key={channel.id} channel={channel} locale={locale} onAction={handleAction} loadingIds={loadingIds} />
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Clock className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                {t('لا توجد قنوات معلقة', 'No pending channels')}
              </h3>
              <p className="text-muted-foreground">
                {t('جميع الطلبات تمت مراجعتها', 'All requests have been reviewed')}
              </p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pt-6 border-t">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                baseUrl={buildPageUrl}
                locale={locale}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Need React for useState
import * as React from "react";