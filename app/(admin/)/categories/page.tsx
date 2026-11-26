"use client";

import * as React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { Plus, Edit, Trash2, Loader2, GripVertical, ChevronLeft, ChevronRight, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
  searchParams: { page?: string };
}

const PER_PAGE = 20;

async function getCategoriesData(searchParams: PageProps['searchParams']) {
  try {
    const admin = getAdminClient();

    const page = parseInt(searchParams.page || '1', 10);
    const from = (page - 1) * PER_PAGE;
    const to = from + PER_PAGE - 1;

    const { data: categories, error, count } = await admin
      .from('categories')
      .select('*', { count: 'exact' })
      .order('display_order', { ascending: true })
      .range(from, to);

    if (error) throw error;

    return {
      categories: categories || [],
      totalCount: count || 0,
      totalPages: Math.ceil((count || 0) / PER_PAGE),
      currentPage: page,
    };
  } catch (error) {
    console.error('Error fetching categories:', error);
    return { categories: [], totalCount: 0, totalPages: 0, currentPage: 1 };
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? 'إدارة التصنيفات - YouTube Connect' : 'Manage Categories - YouTube Connect',
    robots: 'noindex, nofollow',
  };
}

function CategoryForm({ category, onClose, onSubmit, loading, locale }: {
  category?: any;
  onClose: () => void;
  onSubmit: (data: any) => void;
  loading: boolean;
  locale: 'ar' | 'en';
}) {
  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;
  const isEditing = !!category;
  const [formData, setFormData] = React.useState({
    name_ar: category?.name_ar || '',
    name_en: category?.name_en || '',
    slug: category?.slug || '',
    description_ar: category?.description_ar || '',
    description_en: category?.description_en || '',
    icon: category?.icon || '',
    display_order: category?.display_order || 0,
    is_active: category?.is_active ?? true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>{isEditing ? t('تعديل التصنيف', 'Edit Category') : t('إضافة تصنيف جديد', 'Add New Category')}</DialogTitle>
        <DialogDescription>{t('املأ البيانات التالية', 'Fill in the following information')}</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmitForm} className="space-y-4 py-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="name_ar">{t('الاسم بالعربية', 'Name (Arabic)')} *</Label>
            <Input id="name_ar" name="name_ar" value={formData.name_ar} onChange={handleChange} required placeholder={t('مثال: تعليم', 'e.g., Education')} disabled={loading} />
          </div>
          <div>
            <Label htmlFor="name_en">{t('الاسم بالإنجليزية', 'Name (English)')} *</Label>
            <Input id="name_en" name="name_en" value={formData.name_en} onChange={handleChange} required placeholder={t('e.g., Education', 'e.g., Education')} disabled={loading} />
          </div>
        </div>
        <div>
          <Label htmlFor="slug">{t('المعرّف (Slug)', 'Slug')} *</Label>
          <Input id="slug" name="slug" value={formData.slug} onChange={handleChange} required placeholder={t('education', 'education')} disabled={loading && isEditing} />
          <p className="text-xs text-muted-foreground">{t('حروف إنجليزية صغيرة وأرقام وشرطات فقط', 'Lowercase letters, numbers, and hyphens only')}</p>
        </div>
        <div>
          <Label htmlFor="icon">{t('الأيقونة (Lucide)', 'Icon (Lucide)')}</Label>
          <Input id="icon" name="icon" value={formData.icon} onChange={handleChange} placeholder={t('graduation-cap', 'graduation-cap')} disabled={loading} />
          <p className="text-xs text-muted-foreground">{t('اسم الأيقونة من Lucide Icons', 'Lucide icon name')}</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="description_ar">{t('الوصف بالعربية', 'Description (Arabic)')}</Label>
            <Input id="description_ar" name="description_ar" value={formData.description_ar} onChange={handleChange} placeholder={t('وصف التصنيف', 'Category description')} disabled={loading} />
          </div>
          <div>
            <Label htmlFor="description_en">{t('الوصف بالإنجليزية', 'Description (English)')}</Label>
            <Input id="description_en" name="description_en" value={formData.description_en} onChange={handleChange} placeholder={t('Category description', 'Category description')} disabled={loading} />
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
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

export default async function AdminCategoriesPage({ params, searchParams }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const ADMIN_SECRET_PATH = process.env.ADMIN_SECRET_PATH || "admin-panel-x7k9m2";
  const data = await getCategoriesData(searchParams);
  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<any>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const currentPage = data.currentPage;
  const totalPages = data.totalPages;

  const baseParams = new URLSearchParams();
  const buildPageUrl = (page: number) => {
    const params = new URLSearchParams(baseParams);
    params.set('page', page.toString());
    return `/${locale}/${ADMIN_SECRET_PATH}/categories?${params.toString()}`;
  };

  const handleSubmit = async (formData: any) => {
    setSubmitting(true);
    try {
      const url = editingCategory
        ? `/${locale}/${ADMIN_SECRET_PATH}/api/admin/categories/${editingCategory.id}`
        : `/${locale}/${ADMIN_SECRET_PATH}/api/admin/categories`;
      const method = editingCategory ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setDialogOpen(false);
        setEditingCategory(null);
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
    if (!confirm(t('هل أنت متأكد من حذف هذا التصنيف؟', 'Are you sure you want to delete this category?'))) return;

    try {
      const response = await fetch(`/${locale}/${ADMIN_SECRET_PATH}/api/admin/categories/${id}`, {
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t('إدارة التصنيفات', 'Manage Categories')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('إضافة وتعديل وحذف تصنيفات القنوات', 'Add, edit, and delete channel categories')}
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              {t('إضافة تصنيف', 'Add Category')}
            </Button>
          </DialogTrigger>
          <CategoryForm
            category={editingCategory}
            onClose={() => { setDialogOpen(false); setEditingCategory(null); }}
            onSubmit={handleSubmit}
            loading={submitting}
            locale={locale}
          />
        </Dialog>
      </div>

      {/* Categories Table */}
      <Card>
        <CardContent className="p-0">
          {data.categories.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">{t('ترتيب', 'Order')}</TableHead>
                    <TableHead>{t('الأيقونة', 'Icon')}</TableHead>
                    <TableHead>{t('الاسم (AR)', 'Name (AR)')}</TableHead>
                    <TableHead>{t('الاسم (EN)', 'Name (EN)')}</TableHead>
                    <TableHead>{t('المعرّف', 'Slug')}</TableHead>
                    <TableHead className="w-32">{t('الحالة', 'Status')}</TableHead>
                    <TableHead className="w-48">{t('إجراءات', 'Actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.categories.map((cat, index) => (
                    <TableRow key={cat.id} className="hover:bg-muted/50">
                      <TableCell className="font-mono text-muted-foreground">{cat.display_order}</TableCell>
                      <TableCell>
                        {cat.icon && (
                          <span className="text-2xl" style={{ fontFamily: 'lucide' }}>{cat.icon}</span>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{cat.name_ar}</TableCell>
                      <TableCell>{cat.name_en}</TableCell>
                      <TableCell className="font-mono text-sm">{cat.slug}</TableCell>
                      <TableCell>
                        <Badge variant={cat.is_active ? 'success' : 'secondary'}>
                          {cat.is_active ? t('نشط', 'Active') : t('غير نشط', 'Inactive')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" onClick={() => { setEditingCategory(cat); setDialogOpen(true); }}>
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
                                <AlertDialogDescription>{t('لا يمكن التراجع عن حذف هذا التصنيف.', 'This will permanently delete this category.')}</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>{t('إلغاء', 'Cancel')}</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(cat.id)}>{t('حذف', 'Delete')}</AlertDialogAction>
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
              <h3 className="text-lg font-medium text-foreground mb-2">{t('لا توجد تصنيفات', 'No categories found')}</h3>
              <p className="text-muted-foreground mb-4">{t('ابدأ بإضافة أول تصنيف', 'Start by adding your first category')}</p>
              <Button onClick={() => setDialogOpen(true)}>{t('إضافة تصنيف', 'Add Category')}</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}