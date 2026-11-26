import { Metadata } from "next";
import Link from "next/link";
import { Tv, Search, Filter, ChevronLeft, ChevronRight, MoreVertical, Check, X, Star, Edit, Trash2, Loader2, Eye, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { getAdminClient } from "@/lib/supabase/admin";
import { COUNTRIES, LANGUAGES, CHANNEL_STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils/helpers";

interface PageProps {
  params: { locale: string };
  searchParams: {
    page?: string;
    search?: string;
    status?: string;
    category?: string;
    country?: string;
  };
}

const PER_PAGE = 20;

async function getChannelsData(searchParams: PageProps['searchParams']) {
  try {
    const admin = getAdminClient();

    const page = parseInt(searchParams.page || '1', 10);
    const search = searchParams.search || '';
    const status = searchParams.status || '';
    const category = searchParams.category || '';
    const country = searchParams.country || '';

    const from = (page - 1) * PER_PAGE;
    const to = from + PER_PAGE - 1;

    let query = admin
      .from('channels')
      .select(`
        *,
        categories (id, name_ar, name_en, slug)
      `, { count: 'exact' });

    if (search) {
      query = query.or(`channel_name.ilike.%${search}%,description.ilike.%${search}%,owner_name.ilike.%${search}%`);
    }

    if (status) {
      query = query.eq('status', status);
    }

    if (category) {
      query = query.eq('categories.slug', category);
    }

    if (country) {
      query = query.eq('country', country);
    }

    query = query.order('created_at', { ascending: false }).range(from, to);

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

function StatusBadge({ status }: { status: string }) {
  const labels = CHANNEL_STATUS_LABELS[status] || { ar: status, en: status, color: 'bg-gray-100 text-gray-800' };
  return <Badge className={labels.color}>{labels.ar}</Badge>;
}

function ChannelRow({ channel, locale, onAction }: { channel: any; locale: 'ar' | 'en'; onAction: (action: string, id: string, data?: any) => void }) {
  const category = channel.categories;
  const country = COUNTRIES.find(c => c.code === channel.country);
  const language = LANGUAGES.find(l => l.code === channel.language);
  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;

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
        </div>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        {category && (
          <Badge variant="secondary" className="gap-1">
            {locale === 'ar' ? category.name_ar : category.name_en}
          </Badge>
        )}
      </TableCell>
      <TableCell className="hidden lg:table-cell">
        {country && (
          <span className="flex items-center gap-1 text-sm">
            <span>{country.flag}</span>
            {locale === 'ar' ? country.name_ar : country.name_en}
          </span>
        )}
      </TableCell>
      <TableCell className="hidden lg:table-cell">
        {language && (
          <span className="text-sm text-muted-foreground">
            {locale === 'ar' ? language.name_ar : language.name_en}
          </span>
        )}
      </TableCell>
      <TableCell>
        <StatusBadge status={channel.status} />
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">
        {new Date(channel.created_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US')}
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => onAction('view', channel.id)} className="gap-2">
              <Eye className="h-4 w-4" />
              {t('عرض التفاصيل', 'View Details')}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onAction('edit', channel.id)} className="gap-2">
              <Edit className="h-4 w-4" />
              {t('تعديل', 'Edit')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {channel.status !== 'approved' && (
              <DropdownMenuItem onSelect={() => onAction('approve', channel.id)} className="gap-2 text-green-600">
                <Check className="h-4 w-4" />
                {t('موافقة', 'Approve')}
              </DropdownMenuItem>
            )}
            {channel.status === 'approved' && !channel.is_featured && (
              <DropdownMenuItem onSelect={() => onAction('feature', channel.id)} className="gap-2 text-youtube-600">
                <Star className="h-4 w-4" />
                {t('تمييز', 'Feature')}
              </DropdownMenuItem>
            )}
            {channel.status === 'approved' && channel.is_featured && (
              <DropdownMenuItem onSelect={() => onAction('unfeature', channel.id)} className="gap-2 text-yellow-600">
                <Star className="h-4 w-4" />
                {t('إلغاء التميز', 'Unfeature')}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={() => onAction('reject', channel.id)} className="gap-2 text-red-600">
              <X className="h-4 w-4" />
              {t('رفض', 'Reject')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem className="gap-2 text-destructive">
                  <Trash2 className="h-4 w-4" />
                  {t('حذف', 'Delete')}
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('هل أنت متأكد؟', 'Are you sure?')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('لا يمكن التراجع عن حذف هذه القناة. سيتم حذف جميع البيانات المرتبطة بها.', 'This will permanently delete the channel and all associated data.')}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t('إلغاء', 'Cancel')}</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onAction('delete', channel.id)}>{t('حذف', 'Delete')}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </DropdownMenuContent>
        </DropdownMenu>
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
    title: locale === 'ar' ? 'إدارة القنوات - YouTube Connect' : 'Manage Channels - YouTube Connect',
    robots: 'noindex, nofollow',
  };
}

export default async function AdminChannelsPage({ params, searchParams }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const ADMIN_SECRET_PATH = process.env.ADMIN_SECRET_PATH || "admin-panel-x7k9m2";
  const data = await getChannelsData(searchParams);

  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;
  const currentPage = data.currentPage;
  const totalPages = data.totalPages;

  const baseParams = new URLSearchParams();
  if (searchParams.search) baseParams.set('search', searchParams.search);
  if (searchParams.status) baseParams.set('status', searchParams.status);
  if (searchParams.category) baseParams.set('category', searchParams.category);
  if (searchParams.country) baseParams.set('country', searchParams.country);

  const buildPageUrl = (page: number) => {
    const params = new URLSearchParams(baseParams);
    params.set('page', page.toString());
    return `/${locale}/${ADMIN_SECRET_PATH}/channels?${params.toString()}`;
  };

  const handleAction = async (action: string, id: string, extraData?: any) => {
    try {
      let url = `/${locale}/${ADMIN_SECRET_PATH}/api/admin/channels/${id}/${action}`;
      let method = 'POST';
      let body = extraData;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        window.location.reload();
      }
    } catch (error) {
      console.error('Action error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t('إدارة القنوات', 'Manage Channels')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('عرض وتعديل والموافقة على قنوات يوتيوب', 'View, edit, and approve YouTube channels')}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/${locale}/${ADMIN_SECRET_PATH}/channels/pending`}>
            <Button variant="outline" size="sm">
              <Clock className="h-4 w-4 mr-2" />
              {t('القنوات المعلقة', 'Pending Channels')}
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <form className="flex flex-col sm:flex-row gap-4 items-stretch" onSubmit={(e) => e.preventDefault()}>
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
                  window.location.href = `/${locale}/${ADMIN_SECRET_PATH}/channels?${params.toString()}`;
                }}
                className="pl-10 rtl:pl-4 rtl:pr-10"
              />
            </div>

            <Select value={searchParams.status || ''} onValueChange={(value) => {
              const params = new URLSearchParams(baseParams);
              if (value) params.set('status', value);
              else params.delete('status');
              params.delete('page');
              window.location.href = `/${locale}/${ADMIN_SECRET_PATH}/channels?${params.toString()}`;
            }}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t('الحالة', 'Status')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">{t('الكل', 'All')}</SelectItem>
                <SelectItem value="pending">{t('قيد المراجعة', 'Pending')}</SelectItem>
                <SelectItem value="approved">{t('منشورة', 'Approved')}</SelectItem>
                <SelectItem value="rejected">{t('مرفوضة', 'Rejected')}</SelectItem>
                <SelectItem value="suspended">{t('معلقة', 'Suspended')}</SelectItem>
              </SelectContent>
            </Select>

            <Select value={searchParams.category || ''} onValueChange={(value) => {
              const params = new URLSearchParams(baseParams);
              if (value) params.set('category', value);
              else params.delete('category');
              params.delete('page');
              window.location.href = `/${locale}/${ADMIN_SECRET_PATH}/channels?${params.toString()}`;
            }}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={t('التصنيف', 'Category')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">{t('الكل', 'All')}</SelectItem>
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
              window.location.href = `/${locale}/${ADMIN_SECRET_PATH}/channels?${params.toString()}`;
            }}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t('الدولة', 'Country')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">{t('الكل', 'All')}</SelectItem>
                {COUNTRIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.flag} {locale === 'ar' ? c.name_ar : c.name_en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {(searchParams.search || searchParams.status || searchParams.category || searchParams.country) && (
              <Link
                href={`/${locale}/${ADMIN_SECRET_PATH}/channels`}
                className="btn-secondary flex items-center gap-2 px-4 h-10"
              >
                <Filter className="h-4 w-4" />
                {t('مسح الفلاتر', 'Clear Filters')}
              </Link>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Channels Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{t('القنوات', 'Channels')}</CardTitle>
            <span className="text-sm text-muted-foreground">
              {t('إجمالي', 'Total')}: {data.totalCount.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}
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
                    <TableHead>{t('القناة', 'Channel')}</TableHead>
                    <TableHead className="hidden md:table-cell">{t('التصنيف', 'Category')}</TableHead>
                    <TableHead className="hidden lg:table-cell">{t('الدولة', 'Country')}</TableHead>
                    <TableHead className="hidden lg:table-cell">{t('اللغة', 'Language')}</TableHead>
                    <TableHead>{t('الحالة', 'Status')}</TableHead>
                    <TableHead>{t('تاريخ الإضافة', 'Added')}</TableHead>
                    <TableHead className="text-right">{t('إجراءات', 'Actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.channels.map((channel) => (
                    <ChannelRow key={channel.id} channel={channel} locale={locale} onAction={handleAction} />
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Tv className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                {t('لا توجد قنوات', 'No channels found')}
              </h3>
              <p className="text-muted-foreground">
                {t('جرب تغيير معايير البحث أو التصفية', 'Try changing your search or filter criteria')}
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