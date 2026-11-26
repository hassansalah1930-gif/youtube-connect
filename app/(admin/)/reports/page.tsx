"use client";

import * as React from "react";
import { Metadata } from "next";
import { Search, Filter, ChevronLeft, ChevronRight, Flag, Eye, CheckCircle, XCircle, Loader2, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getAdminClient } from "@/lib/supabase/admin";
import { COUNTRIES, LANGUAGES } from "@/lib/constants";
import { cn } from "@/lib/utils/helpers";

interface PageProps {
  params: { locale: string };
  searchParams: { page?: string; search?: string; status?: string };
}

const PER_PAGE = 25;
const REPORT_REASONS = [
  { value: 'spam', label_ar: 'سبام', label_en: 'Spam' },
  { value: 'scam', label_ar: 'احتيال', label_en: 'Scam/Fraud' },
  { value: 'inappropriate', label_ar: 'غير لائق', label_en: 'Inappropriate' },
  { value: 'copyright', label_ar: 'حقوق ملكية', label_en: 'Copyright' },
  { value: 'misleading', label_ar: 'مضلل', label_en: 'Misleading' },
  { value: 'offensive', label_ar: 'مهين', label_en: 'Offensive' },
  { value: 'fake', label_ar: 'مزيف', label_en: 'Fake/Impersonation' },
  { value: 'other', label_ar: 'أخرى', label_en: 'Other' },
];
const REPORT_STATUS = [
  { value: 'pending', label_ar: 'قيد المراجعة', label_en: 'Pending', color: 'warning' },
  { value: 'reviewed', label_ar: 'تمت المراجعة', label_en: 'Reviewed', color: 'blue' },
  { value: 'resolved', label_ar: 'تم الحل', label_en: 'Resolved', color: 'success' },
  { value: 'dismissed', label_ar: 'مرفوض', label_en: 'Dismissed', color: 'secondary' },
];

async function getReportsData(searchParams: PageProps['searchParams']) {
  try {
    const admin = getAdminClient();

    const page = parseInt(searchParams.page || '1', 10);
    const search = searchParams.search || '';
    const status = searchParams.status || '';

    const from = (page - 1) * PER_PAGE;
    const to = from + PER_PAGE - 1;

    let query = admin
      .from('reports')
      .select(`
        *,
        channels (id, channel_name, channel_url, status, image_url)
      `, { count: 'exact' });

    if (search) {
      query = query.or(`reason.ilike.%${search}%,message.ilike.%${search}%,channels.channel_name.ilike.%${search}%`);
    }

    if (status) {
      query = query.eq('status', status);
    }

    query = query.order('created_at', { ascending: false }).range(from, to);

    const { data: reports, error, count } = await query;

    if (error) throw error;

    return {
      reports: reports || [],
      totalCount: count || 0,
      totalPages: Math.ceil((count || 0) / PER_PAGE),
      currentPage: page,
    };
  } catch (error) {
    console.error('Error fetching reports:', error);
    return { reports: [], totalCount: 0, totalPages: 0, currentPage: 1 };
  }
}

function getReasonLabel(reason: string, locale: 'ar' | 'en') {
  const r = REPORT_REASONS.find(x => x.value === reason);
  return r ? (locale === 'ar' ? r.label_ar : r.label_en) : reason;
}

function getStatusLabel(status: string, locale: 'ar' | 'en') {
  const s = REPORT_STATUS.find(x => x.value === status);
  return s ? (locale === 'ar' ? s.label_ar : s.label_en) : status;
}

function getStatusColor(status: string) {
  const s = REPORT_STATUS.find(x => x.value === status);
  return s?.color || 'secondary';
}

function ReportRow({ report, locale, onAction, loadingIds }: { report: any; locale: 'ar' | 'en'; onAction: (action: string, id: string, data?: any) => void; loadingIds: Set<string> }) {
  const channel = report.channels;
  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;
  const isLoading = loadingIds.has(report.id);

  return (
    <TableRow className="hover:bg-muted/50">
      <TableCell>
        <div className="flex items-center gap-3">
          {channel?.image_url ? (
            <img src={channel.image_url} alt="" className="w-10 h-10 rounded object-cover" />
          ) : (
            <div className="w-10 h-10 rounded bg-gradient-to-br from-navy-900 to-youtube-600 flex items-center justify-center">
              <Flag className="h-5 w-5 text-white/50" />
            </div>
          )}
          <div>
            <p className="font-medium">{channel?.channel_name || 'Unknown'}</p>
            <p className="text-xs text-muted-foreground truncate max-w-xs">{report.message?.substring(0, 50)}...</p>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant="secondary">{getReasonLabel(report.reason, locale)}</Badge>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        <p className="text-sm text-muted-foreground max-w-xs truncate">{report.message}</p>
      </TableCell>
      <TableCell>
        <Badge variant={getStatusColor(report.status) as any}>{getStatusLabel(report.status, locale)}</Badge>
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">
        {new Date(report.created_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
          year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        })}
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => onAction('view', report.id)} className="gap-2">
              <Eye className="h-4 w-4" />
              {t('عرض التفاصيل', 'View Details')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {report.status !== 'resolved' && (
              <DropdownMenuItem onSelect={() => onAction('resolve', report.id)} className="gap-2 text-green-600">
                <CheckCircle className="h-4 w-4" />
                {t('حل البلاغ', 'Resolve')}
              </DropdownMenuItem>
            )}
            {report.status !== 'dismissed' && (
              <DropdownMenuItem onSelect={() => onAction('dismiss', report.id)} className="gap-2 text-red-600">
                <XCircle className="h-4 w-4" />
                {t('رفض البلاغ', 'Dismiss')}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}

function ReportDetailDialog({ report, onClose, locale }: { report: any; onClose: () => void; locale: 'ar' | 'en' }) {
  const channel = report.channels;
  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;

  return (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>{t('تفاصيل البلاغ', 'Report Details')}</DialogTitle>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>{t('القناة', 'Channel')}</Label>
            <p className="font-medium">{channel?.channel_name || 'Unknown'}</p>
          </div>
          <div>
            <Label>{t('سبب البلاغ', 'Reason')}</Label>
            <Badge variant="secondary">{getReasonLabel(report.reason, locale)}</Badge>
          </div>
        </div>
        <div>
          <Label>{t('تفاصيل البلاغ', 'Report Details')}</Label>
          <p className="whitespace-pre-wrap">{report.message}</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <Label>{t('الحالة', 'Status')}</Label>
            <Badge variant={getStatusColor(report.status) as any}>{getStatusLabel(report.status, locale)}</Badge>
          </div>
          <div>
            <Label>{t('تاريخ البلاغ', 'Reported At')}</Label>
            <p>{new Date(report.created_at).toLocaleString(locale === 'ar' ? 'ar-SA' : 'en-US')}</p>
          </div>
          <div>
            <Label>{t('IP المبلغ', 'Reporter IP')}</Label>
            <p className="font-mono">{report.reporter_ip || 'Unknown'}</p>
          </div>
          {report.admin_notes && (
            <div className="sm:col-span-2">
              <Label>{t('ملاحظات الإدارة', 'Admin Notes')}</Label>
              <p className="bg-muted p-3 rounded">{report.admin_notes}</p>
            </div>
          )}
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>{t('إغلاق', 'Close')}</Button>
      </DialogFooter>
    </DialogContent>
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
      <button
        onClick={() => window.location.href = baseUrl(currentPage - 1)}
        className={`btn-secondary p-2 rounded-lg ${!hasPrevPage ? 'opacity-50 pointer-events-none' : ''}`}
        aria-label={t('الصفحة السابقة', 'Previous page')}
        disabled={!hasPrevPage}
      >
        <ChevronRight className={cn("h-4 w-4", locale === 'ar' ? 'rotate-180' : '')} />
      </button>
      {pages.map((page, index) =>
        page === '...' ? (
          <span key={`ellipsis-${index}`} className="px-2 text-muted-foreground">...</span>
        ) : (
          <button
            key={page}
            onClick={() => window.location.href = baseUrl(page as number)}
            className={`btn-secondary px-3 py-2 rounded-lg min-w-[40px] text-center ${page === currentPage ? 'bg-primary text-primary-foreground' : ''}`}
            aria-label={`${t('صفحة', 'Page')} ${page}`}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </button>
        )
      )}
      <button
        onClick={() => window.location.href = baseUrl(currentPage + 1)}
        className={`btn-secondary p-2 rounded-lg ${!hasNextPage ? 'opacity-50 pointer-events-none' : ''}`}
        aria-label={t('الصفحة التالية', 'Next page')}
        disabled={!hasNextPage}
      >
        <ChevronLeft className={cn("h-4 w-4", locale === 'ar' ? 'rotate-180' : '')} />
      </button>
    </nav>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? 'إدارة البلاغات - YouTube Connect' : 'Manage Reports - YouTube Connect',
    robots: 'noindex, nofollow',
  };
}

export default async function AdminReportsPage({ params, searchParams }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const ADMIN_SECRET_PATH = process.env.ADMIN_SECRET_PATH || "admin-panel-x7k9m2";
  const data = await getReportsData(searchParams);
  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;

  const [viewingReport, setViewingReport] = React.useState<any>(null);
  const [loadingIds, setLoadingIds] = React.useState<Set<string>>(new Set());

  const currentPage = data.currentPage;
  const totalPages = data.totalPages;

  const baseParams = new URLSearchParams();
  if (searchParams.search) baseParams.set('search', searchParams.search);
  if (searchParams.status) baseParams.set('status', searchParams.status);

  const buildPageUrl = (page: number) => {
    const params = new URLSearchParams(baseParams);
    params.set('page', page.toString());
    return `/${locale}/${ADMIN_SECRET_PATH}/reports?${params.toString()}`;
  };

  const handleAction = async (action: string, id: string, extraData?: any) => {
    if (action === 'view') {
      const report = data.reports.find(r => r.id === id);
      if (report) setViewingReport(report);
      return;
    }

    setLoadingIds(prev => new Set(prev).add(id));
    try {
      const response = await fetch(`/${locale}/${ADMIN_SECRET_PATH}/api/admin/reports/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: action === 'resolve' ? 'resolved' : 'dismissed', ...extraData }),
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
            {t('إدارة البلاغات', 'Manage Reports')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('مراجعة ومعالجة البلاغات الواردة على القنوات', 'Review and process reports on channels')}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap gap-4 text-sm">
        {REPORT_STATUS.map(s => (
          <Badge key={s.value} variant={s.color as any} className="gap-1">
            {locale === 'ar' ? s.label_ar : s.label_en}
            <span className="bg-background/50 px-2 py-0.5 rounded">
              {data.reports.filter(r => r.status === s.value).length}
            </span>
          </Badge>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <form className="flex flex-wrap gap-4 items-end" onSubmit={(e) => e.preventDefault()}>
            <div className="relative flex-1 min-w-[250px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground rtl:left-auto rtl:right-3" />
              <Input
                type="search"
                placeholder={t('ابحث في البلاغات...', 'Search reports...')}
                value={searchParams.search || ''}
                onChange={(e) => {
                  const params = new URLSearchParams(baseParams);
                  if (e.target.value) params.set('search', e.target.value);
                  else params.delete('search');
                  params.delete('page');
                  window.location.href = `/${locale}/${ADMIN_SECRET_PATH}/reports?${params.toString()}`;
                }}
                className="pl-10 rtl:pl-4 rtl:pr-10"
              />
            </div>

            <Select value={searchParams.status || ''} onValueChange={(value) => {
              const params = new URLSearchParams(baseParams);
              if (value) params.set('status', value);
              else params.delete('status');
              params.delete('page');
              window.location.href = `/${locale}/${ADMIN_SECRET_PATH}/reports?${params.toString()}`;
            }}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={t('الحالة', 'Status')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">{t('الكل', 'All')}</SelectItem>
                {REPORT_STATUS.map(s => (
                  <SelectItem key={s.value} value={s.value}>
                    {locale === 'ar' ? s.label_ar : s.label_en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {(searchParams.search || searchParams.status) && (
              <button
                onClick={() => window.location.href = `/${locale}/${ADMIN_SECRET_PATH}/reports`}
                className="btn-secondary flex items-center gap-2 px-4 h-10"
              >
                <Filter className="h-4 w-4" />
                {t('مسح الفلاتر', 'Clear Filters')}
              </button>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card>
        <CardContent className="p-0">
          {data.reports.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('القناة / البلاغ', 'Channel / Report')}</TableHead>
                    <TableHead>{t('السبب', 'Reason')}</TableHead>
                    <TableHead className="hidden md:table-cell">{t('التفاصيل', 'Details')}</TableHead>
                    <TableHead>{t('الحالة', 'Status')}</TableHead>
                    <TableHead>{t('التاريخ', 'Date')}</TableHead>
                    <TableHead className="w-48">{t('إجراءات', 'Actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.reports.map((report) => (
                    <ReportRow key={report.id} report={report} locale={locale} onAction={handleAction} loadingIds={loadingIds} />
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Flag className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">{t('لا توجد بلاغات', 'No reports found')}</h3>
              <p className="text-muted-foreground">{t('لم يتم تقديم أي بلاغات بعد', 'No reports have been submitted yet')}</p>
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

      {/* View Report Dialog */}
      {viewingReport && (
        <Dialog open={!!viewingReport} onOpenChange={open => { if (!open) setViewingReport(null); }}>
          <ReportDetailDialog report={viewingReport} onClose={() => setViewingReport(null)} locale={locale} />
        </Dialog>
      )}
    </div>
  );
}