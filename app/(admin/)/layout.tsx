import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { AdminSidebar } from "@/components/layout/admin-sidebar";

const ADMIN_SECRET_PATH = process.env.ADMIN_SECRET_PATH || "admin-panel-x7k9m2";

interface AdminLayoutProps {
  children: React.ReactNode;
  params: { locale: string };
}

export async function generateMetadata({ params }: AdminLayoutProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? 'لوحة الإدارة - YouTube Connect' : 'Admin Dashboard - YouTube Connect',
    description: locale === 'ar' ? 'لوحة تحكم إدارة منصة YouTube Connect' : 'YouTube Connect Admin Dashboard',
    robots: 'noindex, nofollow',
  };
}

export default async function AdminLayout({ children, params }: AdminLayoutProps) {
  const locale = params.locale as 'ar' | 'en';
  const cookieStore = await cookies();
  const authCookie = cookieStore.get('admin-auth');

  // Check authentication
  if (!authCookie || authCookie.value !== 'true') {
    redirect(`/${locale}/${ADMIN_SECRET_PATH}/login?redirect=/${locale}/${ADMIN_SECRET_PATH}/dashboard`);
  }

  return (
    <div className="flex h-screen bg-background" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <header className="h-16 border-b bg-card px-6 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-foreground">
            {locale === 'ar' ? 'لوحة التحكم' : 'Dashboard'}
          </h1>
          <div className="flex items-center gap-4">
            <Link
              href={`/${locale}`}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              target="_blank"
            >
              ← {locale === 'ar' ? 'عرض الموقع' : 'View Site'}
            </Link>
            <form action={`/${locale}/${ADMIN_SECRET_PATH}/logout`} method="POST">
              <button type="submit" className="text-sm text-muted-foreground hover:text-destructive transition-colors">
                {locale === 'ar' ? 'تسجيل الخروج' : 'Logout'}
              </button>
            </form>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}