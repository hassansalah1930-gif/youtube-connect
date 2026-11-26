import { Metadata } from "next";
import Link from "next/link";
import { Youtube, Tv, Clock, Star, TrendingUp, Users, Flag, FolderTree, HelpCircle, Settings, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getAdminClient } from "@/lib/supabase/admin";

interface PageProps {
  params: { locale: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? 'لوحة التحكم - YouTube Connect' : 'Dashboard - YouTube Connect',
    description: locale === 'ar' ? 'لوحة تحكم إدارة منصة YouTube Connect' : 'YouTube Connect Admin Dashboard',
    robots: 'noindex, nofollow',
  };
}

async function getDashboardStats() {
  try {
    const admin = getAdminClient();

    const [
      { count: totalChannels },
      { count: publishedChannels },
      { count: pendingChannels },
      { count: rejectedChannels },
      { count: featuredChannels },
      { count: totalReports },
      { count: pendingReports },
      { count: totalCategories },
    ] = await Promise.all([
      admin.from('channels').select('*', { count: 'exact', head: true }),
      admin.from('channels').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
      admin.from('channels').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      admin.from('channels').select('*', { count: 'exact', head: true }).eq('status', 'rejected'),
      admin.from('channels').select('*', { count: 'exact', head: true }).eq('status', 'approved').eq('is_featured', true),
      admin.from('reports').select('*', { count: 'exact', head: true }),
      admin.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      admin.from('categories').select('*', { count: 'exact', head: true }).eq('is_active', true),
    ]);

    // Recent channels
    const { data: recentChannels } = await admin
      .from('channels')
      .select(`
        id, channel_name, status, created_at, is_featured,
        categories (name_ar, name_en, slug)
      `)
      .order('created_at', { ascending: false })
      .limit(5);

    // Recent reports
    const { data: recentReports } = await admin
      .from('reports')
      .select(`
        id, reason, status, created_at,
        channels (channel_name)
      `)
      .order('created_at', { ascending: false })
      .limit(5);

    return {
      stats: {
        totalChannels: totalChannels || 0,
        publishedChannels: publishedChannels || 0,
        pendingChannels: pendingChannels || 0,
        rejectedChannels: rejectedChannels || 0,
        featuredChannels: featuredChannels || 0,
        totalReports: totalReports || 0,
        pendingReports: pendingReports || 0,
        totalCategories: totalCategories || 0,
      },
      recentChannels: recentChannels || [],
      recentReports: recentReports || [],
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return {
      stats: {
        totalChannels: 0,
        publishedChannels: 0,
        pendingChannels: 0,
        rejectedChannels: 0,
        featuredChannels: 0,
        totalReports: 0,
        pendingReports: 0,
        totalCategories: 0,
      },
      recentChannels: [],
      recentReports: [],
    };
  }
}

function StatCard({ icon: Icon, title, value, change, href, color = "primary", locale }: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  value: number | string;
  change?: string;
  href?: string;
  color?: string;
  locale: 'ar' | 'en';
}) {
  const colors = {
    primary: "bg-primary/10 text-primary",
    youtube: "bg-youtube-100 text-youtube-600 dark:bg-youtube-900/30 dark:text-youtube-400",
    green: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400",
    yellow: "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400",
    red: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
    blue: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    purple: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
  };

  const content = (
    <Card className="h-full">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold text-foreground mt-1">{value}</p>
            {change && (
              <p className="text-sm text-green-600 mt-1">{change}</p>
            )}
          </div>
          <div className={`p-3 rounded-xl ${colors[color as keyof typeof colors] || colors.primary}`}>
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block hover:opacity-80 transition-opacity">
        {content}
      </Link>
    );
  }

  return content;
}

function RecentItem({ icon: Icon, title, subtitle, badge, badgeColor, locale }: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  locale: 'ar' | 'en';
}) {
  const badgeColors = {
    primary: "bg-primary/10 text-primary",
    youtube: "bg-youtube-100 text-youtube-600",
    green: "bg-green-100 text-green-600",
    yellow: "bg-yellow-100 text-yellow-600",
    red: "bg-red-100 text-red-600",
    blue: "bg-blue-100 text-blue-600",
  };

  return (
    <div className="flex items-center gap-4 p-4 hover:bg-muted/50 rounded-lg transition-colors">
      <div className="p-2 rounded-lg bg-muted/50">
        <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-foreground truncate">{title}</p>
        {subtitle && <p className="text-sm text-muted-foreground truncate">{subtitle}</p>}
      </div>
      {badge && (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${badgeColors[badgeColor as keyof typeof badgeColors] || badgeColors.primary}`}>
          {badge}
        </span>
      )}
    </div>
  );
}

export default async function AdminDashboard({ params }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const ADMIN_SECRET_PATH = process.env.ADMIN_SECRET_PATH || "admin-panel-x7k9m2";
  const data = await getDashboardStats();
  const { stats, recentChannels, recentReports } = data;

  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t('لوحة التحكم', 'Dashboard')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('نظرة عامة على إحصائيات المنصة', 'Overview of platform statistics')}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/${locale}/${ADMIN_SECRET_PATH}/channels/pending`}>
            <Button variant="outline" size="sm">
              <Clock className="h-4 w-4 mr-2" aria-hidden="true" />
              {t('مراجعة القنوات', 'Review Channels')}
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Tv}
          title={t('إجمالي القنوات', 'Total Channels')}
          value={stats.totalChannels.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}
          color="primary"
          locale={locale}
        />
        <StatCard
          icon={Youtube}
          title={t('قنوات منشورة', 'Published Channels')}
          value={stats.publishedChannels.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}
          color="green"
          locale={locale}
        />
        <StatCard
          icon={Clock}
          title={t('قيد المراجعة', 'Pending Review')}
          value={stats.pendingChannels.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}
          color="yellow"
          href={`/${locale}/${ADMIN_SECRET_PATH}/channels/pending`}
          locale={locale}
        />
        <StatCard
          icon={Star}
          title={t('قنوات مميزة', 'Featured Channels')}
          value={stats.featuredChannels.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}
          color="youtube"
          locale={locale}
        />
        <StatCard
          icon={Flag}
          title={t('إجمالي البلاغات', 'Total Reports')}
          value={stats.totalReports.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}
          color="blue"
          locale={locale}
        />
        <StatCard
          icon={Flag}
          title={t('بلاغات معلقة', 'Pending Reports')}
          value={stats.pendingReports.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}
          color="red"
          href={`/${locale}/${ADMIN_SECRET_PATH}/reports`}
          locale={locale}
        />
        <StatCard
          icon={FolderTree}
          title={t('التصنيفات النشطة', 'Active Categories')}
          value={stats.totalCategories.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}
          color="purple"
          locale={locale}
        />
        <StatCard
          icon={TrendingUp}
          title={t('معدل الموافقة', 'Approval Rate')}
          value={
            stats.totalChannels > 0
              ? `${((stats.publishedChannels / stats.totalChannels) * 100).toFixed(1)}%`
              : '0%'
          }
          color="green"
          locale={locale}
        />
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Channels */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>
              {t('أحدث القنوات المضافة', 'Recent Channels')}
            </CardTitle>
            <Link href={`/${locale}/${ADMIN_SECRET_PATH}/channels`} className="text-sm text-primary hover:underline">
              {t('عرض الكل', 'View All')}
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {recentChannels.length > 0 ? (
              <div className="divide-y">
                {recentChannels.map((channel) => (
                  <RecentItem
                    key={channel.id}
                    icon={Tv}
                    title={channel.channel_name}
                    subtitle={
                      channel.categories
                        ? locale === 'ar'
                          ? channel.categories.name_ar
                          : channel.categories.name_en
                        : undefined
                    }
                    badge={
                      channel.status === 'approved'
                        ? t('منشورة', 'Published')
                        : channel.status === 'pending'
                        ? t('قيد المراجعة', 'Pending')
                        : channel.status === 'rejected'
                        ? t('مرفوضة', 'Rejected')
                        : t('معلقة', 'Suspended')
                    }
                    badgeColor={
                      channel.status === 'approved' ? 'green'
                      : channel.status === 'pending' ? 'yellow'
                      : channel.status === 'rejected' ? 'red' : 'blue'
                    }
                    locale={locale}
                  />
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-muted-foreground">
                {t('لا توجد قنوات حديثة', 'No recent channels')}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Reports */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>
              {t('أحدث البلاغات', 'Recent Reports')}
            </CardTitle>
            <Link href={`/${locale}/${ADMIN_SECRET_PATH}/reports`} className="text-sm text-primary hover:underline">
              {t('عرض الكل', 'View All')}
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {recentReports.length > 0 ? (
              <div className="divide-y">
                {recentReports.map((report) => (
                  <RecentItem
                    key={report.id}
                    icon={Flag}
                    title={report.channels?.channel_name || 'Unknown Channel'}
                    subtitle={
                      report.reason === 'spam' ? t('سبام', 'Spam')
                      : report.reason === 'scam' ? t('احتيال', 'Scam')
                      : report.reason === 'inappropriate' ? t('غير لائق', 'Inappropriate')
                      : report.reason === 'copyright' ? t('حقوق ملكية', 'Copyright')
                      : report.reason === 'misleading' ? t('مضلل', 'Misleading')
                      : report.reason === 'offensive' ? t('مهين', 'Offensive')
                      : report.reason === 'fake' ? t('مزيف', 'Fake')
                      : t('أخرى', 'Other')
                    }
                    badge={
                      report.status === 'pending' ? t('قيد المراجعة', 'Pending')
                      : report.status === 'reviewed' ? t('تمت المراجعة', 'Reviewed')
                      : report.status === 'resolved' ? t('تم الحل', 'Resolved')
                      : t('مرفوض', 'Dismissed')
                    }
                    badgeColor={
                      report.status === 'pending' ? 'yellow'
                      : report.status === 'reviewed' ? 'blue'
                      : report.status === 'resolved' ? 'green' : 'red'
                    }
                    locale={locale}
                  />
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-muted-foreground">
                {t('لا توجد بلاغات حديثة', 'No recent reports')}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>{t('إجراءات سريعة', 'Quick Actions')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Link href={`/${locale}/${ADMIN_SECRET_PATH}/channels/pending`}>
              <Button variant="outline" className="gap-2">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {t('مراجعة القنوات المعلقة', 'Review Pending Channels')}
              </Button>
            </Link>
            <Link href={`/${locale}/${ADMIN_SECRET_PATH}/channels`}>
              <Button variant="outline" className="gap-2">
                <Tv className="h-4 w-4" aria-hidden="true" />
                {t('إدارة جميع القنوات', 'Manage All Channels')}
              </Button>
            </Link>
            <Link href={`/${locale}/${ADMIN_SECRET_PATH}/categories`}>
              <Button variant="outline" className="gap-2">
                <FolderTree className="h-4 w-4" aria-hidden="true" />
                {t('إدارة التصنيفات', 'Manage Categories')}
              </Button>
            </Link>
            <Link href={`/${locale}/${ADMIN_SECRET_PATH}/reports`}>
              <Button variant="outline" className="gap-2">
                <Flag className="h-4 w-4" aria-hidden="true" />
                {t('مراجعة البلاغات', 'Review Reports')}
              </Button>
            </Link>
            <Link href={`/${locale}/${ADMIN_SECRET_PATH}/settings`}>
              <Button variant="outline" className="gap-2">
                <Settings className="h-4 w-4" aria-hidden="true" />
                {t('إعدادات الموقع', 'Site Settings')}
              </Button>
            </Link>
            <Link href={`/${locale}/${ADMIN_SECRET_PATH}/faq`}>
              <Button variant="outline" className="gap-2">
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                {t('إدارة الأسئلة الشائعة', 'Manage FAQ')}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}