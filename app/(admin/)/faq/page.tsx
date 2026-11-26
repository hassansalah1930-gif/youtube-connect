"use client";

import * as React from "react";
import { Metadata } from "next";
import { Plus, Edit, Trash2, Loader2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { getAdminClient } from "@/lib/supabase/admin";
import { cn } from "@/lib/utils/helpers";

interface PageProps {
  params: { locale: string };
  searchParams: { page?: string; search?: string; category?: string };
}

const PER_PAGE = 20;
const FAQ_CATEGORIES = ['general', 'submission', 'moderation', 'technical'];

async function getFAQData(searchParams: PageProps['searchParams']) {
  try {
    const admin = getAdminClient();

    const page = parseInt(searchParams.page || '1', 10);
    const search = searchParams.search || '';
    const category = searchParams.category || '';

    const from = (page - 1) * PER_PAGE;
    const to = from + PER_PAGE - 1;

    let query = admin.from('faq').select('*', { count: 'exact' });

    if (search) {
      query = query.or(`question_ar.ilike.%${search}%,question_en.ilike.%${search}%,answer_ar.ilike.%${search}%,answer_en.ilike.%${search}%`);
    }

    if (category) {
      query = query.eq('category', category);
    }

    query = query.order('display_order', { ascending: true }).range(from, to);

    const { data: faqs, error, count } = await query;

    if (error) throw error;

    return {
      faqs: faqs || [],
      totalCount: count || 0,
      totalPages: Math.ceil((count || 0) / PER_PAGE),
      currentPage: page,
    };
  } catch (error) {
    console.error('Error fetching FAQs:', error);
    return { faqs: [], totalCount: 0, totalPages: 0, currentPage: 1 };
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? 'إدارة الأسئلة الشائعة - YouTube Connect' : 'Manage FAQ - YouTube Connect',
    robots: 'noindex, nofollow',
  };
}

function FAQForm({ faq, onClose, onSubmit, loading, locale }: {
  faq?: any;
  onClose: () => void;
  onSubmit: (data: any) => void;
  loading: boolean;
  locale: 'ar' | 'en';
}) {
  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;
  const isEditing = !!faq;
  const [formData, setFormData] = React.useState({
    question_ar: faq?.question_ar || '',
    answer_ar: faq?.answer_ar || '',
    question_en: faq?.question_en || '',
    answer_en: faq?.answer_en || '',
    category: faq?.category || 'general',
    display_order: faq?.display_order || 0,
    is_active: faq?.is_active ?? true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <DialogContent className="max-w-3xl">
      <DialogHeader>
        <DialogTitle>{isEditing ? t('تعديل السؤال', 'Edit FAQ') : t('إضافة سؤال جديد', 'Add New FAQ')}</DialogTitle>
        <DialogDescription>{t('املأ البيانات التالية باللغتين العربية والإنجليزية', 'Fill in the following information in both Arabic and English')}</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmitForm} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="question_ar">{t('السؤال بالعربية', 'Question (Arabic)')} *</Label>
            <Input id="question_ar" name="question_ar" value={formData.question_ar} onChange={handleChange} required placeholder={t('اكتب السؤال بالعربية', 'Enter question in Arabic')} disabled={loading} />
          </div>
          <div>
            <Label htmlFor="question_en">{t('السؤال بالإنجليزية', 'Question (English)')} *</Label>
            <Input id="question_en" name="question_en" value={formData.question_en} onChange={handleChange} required placeholder={t('Enter question in English', 'Enter question in English')} disabled={loading} />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="answer_ar">{t('الإجابة بالعربية', 'Answer (Arabic)')} *</Label>
            <Textarea id="answer_ar" name="answer_ar" value={formData.answer_ar} onChange={handleChange} required placeholder={t('اكتب الإجابة بالعربية', 'Enter answer in Arabic')} disabled={loading} rows={4} />
          </div>
          <div>
            <Label htmlFor="answer_en">{t('الإجابة بالإنجليزية', 'Answer (English)')} *</Label>
            <Textarea id="answer_en" name="answer_en" value={formData.answer_en} onChange={handleChange} required placeholder={t('Enter answer in English', 'Enter answer in English')} disabled={loading} rows={4} />
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="category">{t('الفئة', 'Category')}</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))} disabled={loading}>
              <SelectTrigger id="category">
                <SelectValue placeholder={t('اختر الفئة', 'Select category')} />
              </SelectTrigger>
              <SelectContent>
                {FAQ_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>{t(cat === 'general' ? 'عام' : cat === 'submission' ? 'إضافة قناة' : cat === 'moderation' ? 'المراجعة' : 'تقني', cat)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="display_order">{t('ترتيب العرض', 'Display Order')}</Label>
            <Input id="display_order" name="display_order" type="number" value={formData.display_order} onChange={handleChange} min="0" disabled={loading} />
          </div>
          <div className="flex items-end">
            <div className="flex items-center space-x-2 rtl:space-x-reverse w-full">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                disabled={loading}
              />
              <Label htmlFor="is_active" className="mb-0 cursor-pointer">{t('نشط', 'Active')}</Label>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            {t('إلغاء', 'Cancel')}
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                {t('جاري الحفظ...', 'Saving...')}
              </>
            ) : (
              t('حفظ', 'Save')
            )}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

export default async function AdminFAQPage({ params, searchParams }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const ADMIN_SECRET_PATH = process.env.ADMIN_SECRET_PATH || "admin-panel-x7k9m2";
  const data = await getFAQData(searchParams);
  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingFAQ, setEditingFAQ] = React.useState<any>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const currentPage = data.currentPage;
  const totalPages = data.totalPages;

  const baseParams = new URLSearchParams();
  if (searchParams.search) baseParams.set('search', searchParams.search);
  if (searchParams.category) baseParams.set('category', searchParams.category);

  const buildPageUrl = (page: number) => {
    const params = new URLSearchParams(baseParams);
    params.set('page', page.toString());
    return `/${locale}/${ADMIN_SECRET_PATH}/faq?${params.toString()}`;
  };

  const handleSubmit = async (formData: any) => {
    setSubmitting(true);
    try {
      const url = editingFAQ
        ? `/${locale}/${ADMIN_SECRET_PATH}/api/admin/faq/${editingFAQ.id}`
        : `/${locale}/${ADMIN_SECRET_PATH}/api/admin/faq`;
      const method = editingFAQ ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setDialogOpen(false);
        setEditingFAQ(null);
        window.location.reload();
      } else {
        const error = await response.json();
        alert(error.error || t('فشل في الحفظ', 'Save failed'));
      }
    } catch (error) {
      console.error('Submit error:', error);
      alert(t('حدث خطأ', 'An error occurred'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('هل أنت متأكد من حذف هذا السؤال؟', 'Are you sure you want to delete this FAQ?'))) return;

    try {
      const response = await fetch(`/${locale}/${ADMIN_SECRET_PATH}/api/admin/faq/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        window.location.reload();
      } else {
        const error = await response.json();
        alert(error.error || t('فشل في الحذف', 'Delete failed'));
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert(t('حدث خطأ', 'An error occurred'));
    }
  };

  const getCategoryLabel = (cat: string) => {
    const labels: Record<string, { ar: string; en: string }> = {
      general: { ar: 'عام', en: 'General' },
      submission: { ar: 'إضافة قناة', en: 'Submission' },
      moderation: { ar: 'المراجعة', en: 'Moderation' },
      technical: { ar: 'تقني', en: 'Technical' },
    };
    return labels[cat]?.[locale === 'ar' ? 'ar' : 'en'] || cat;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t('إدارة الأسئلة الشائعة', 'Manage FAQ')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('إضافة وتعديل وحذف الأسئلة الشائعة', 'Add, edit, and delete frequently asked questions')}
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              {t('إضافة سؤال', 'Add FAQ')}
            </Button>
          </DialogTrigger>
          <FAQForm
            faq={editingFAQ}
            onClose={() => { setDialogOpen(false); setEditingFAQ(null); }}
            onSubmit={handleSubmit}
            loading={submitting}
            locale={locale}
          />
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <form className="flex flex-wrap gap-4 items-end" onSubmit={(e) => e.preventDefault()}>
            <div className="relative flex-1 min-w-[250px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground rtl:left-auto rtl:right-3" />
              <Input
                type="search"
                placeholder={t('ابحث في الأسئلة...', 'Search questions...')}
                value={searchParams.search || ''}
                onChange={(e) => {
                  const params = new URLSearchParams(baseParams);
                  if (e.target.value) params.set('search', e.target.value);
                  else params.delete('search');
                  params.delete('page');
                  window.location.href = `/${locale}/${ADMIN_SECRET_PATH}/faq?${params.toString()}`;
                }}
                className="pl-10 rtl:pl-4 rtl:pr-10"
              />
            </div>

            <Select value={searchParams.category || ''} onValueChange={(value) => {
              const params = new URLSearchParams(baseParams);
              if (value) params.set('category', value);
              else params.delete('category');
              params.delete('page');
              window.location.href = `/${locale}/${ADMIN_SECRET_PATH}/faq?${params.toString()}`;
            }}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={t('الفئة', 'Category')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">{t('الكل', 'All')}</SelectItem>
                {FAQ_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>{getCategoryLabel(cat)}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {(searchParams.search || searchParams.category) && (
              <Link
                href={`/${locale}/${ADMIN_SECRET_PATH}/faq`}
                className="btn-secondary flex items-center gap-2 px-4 h-10"
              >
                <span>{t('مسح الفلاتر', 'Clear Filters')}</span>
              </Link>
            )}
          </form>
        </CardContent>
      </Card>

      {/* FAQ Table */}
      <Card>
        <CardContent className="p-0">
          {data.faqs.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">{t('ترتيب', 'Order')}</TableHead>
                    <TableHead>{t('السؤال (AR)', 'Question (AR)')}</TableHead>
                    <TableHead>{t('السؤال (EN)', 'Question (EN)')}</TableHead>
                    <TableHead className="w-40">{t('الفئة', 'Category')}</TableHead>
                    <TableHead className="w-32">{t('الحالة', 'Status')}</TableHead>
                    <TableHead className="w-48">{t('إجراءات', 'Actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.faqs.map((faq) => (
                    <TableRow key={faq.id} className="hover:bg-muted/50">
                      <TableCell className="font-mono text-muted-foreground">{faq.display_order}</TableCell>
                      <TableCell className="max-w-xs truncate">{faq.question_ar}</TableCell>
                      <TableCell className="max-w-xs truncate">{faq.question_en}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{getCategoryLabel(faq.category || 'general')}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={faq.is_active ? 'success' : 'secondary'}>
                          {faq.is_active ? t('نشط', 'Active') : t('غير نشط', 'Inactive')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" onClick={() => { setEditingFAQ(faq); setDialogOpen(true); }}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-destructive hover:bg-red-50">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>{t('هل أنت متأكد؟', 'Are you sure?')}</AlertDialogTitle>
                                <AlertDialogDescription>{t('لا يمكن التراجع عن حذف هذا السؤال.', 'This will permanently delete this FAQ.')}</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>{t('إلغاء', 'Cancel')}</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(faq.id)}>{t('حذف', 'Delete')}</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent                          />
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Plus className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">{t('لا توجد أسئلة', 'No FAQs found')}</h3>
              <p className="text-muted-foreground mb-4">{t('ابدأ بإضافة أول سؤال', 'Start by adding your first question')}</p>
              <Button onClick={() => setDialogOpen(true)}>{t('إضافة سؤال', 'Add FAQ')}</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center">
          <nav className="flex items-center gap-1" aria-label={t('ترقيم الصفحات', 'Pagination')}>
            <Link
              href={buildPageUrl(currentPage - 1)}
              className={`btn-secondary p-2 rounded-lg ${currentPage <= 1 ? 'opacity-50 pointer-events-none' : ''}`}
              aria-label={t('الصفحة السابقة', 'Previous page')}
              aria-disabled={currentPage <= 1}
            >
              <ChevronRight className={cn("h-4 w-4", locale === 'ar' ? 'rotate-180' : '')} />
            </Link>
            {[...Array(totalPages)].map((_, i) => i + 1).map((page) => (
              <Link
                key={page}
                href={buildPageUrl(page)}
                className={`btn-secondary px-3 py-2 rounded-lg min-w-[40px] text-center ${page === currentPage ? 'bg-primary text-primary-foreground' : ''}`}
                aria-label={`${t('صفحة', 'Page')} ${page}`}
                aria-current={page === currentPage ? 'page' : undefined}
              >
                {page}
              </Link>
            ))}
            <Link
              href={buildPageUrl(currentPage + 1)}
              className={`btn-secondary p-2 rounded-lg ${currentPage >= totalPages ? 'opacity-50 pointer-events-none' : ''}`}
              aria-label={t('الصفحة التالية', 'Next page')}
              aria-disabled={currentPage >= totalPages}
            >
              <ChevronLeft className={cn("h-4 w-4", locale === 'ar' ? 'rotate-180' : '')} />
            </Link>
          </nav>
        </div>
      )}
    </div>
  );
}