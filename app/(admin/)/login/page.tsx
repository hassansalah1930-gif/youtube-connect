"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Eye, EyeOff, Loader2, AlertCircle, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { useLanguage } from "@/components/providers/language-provider";
import { cn } from "@/lib/utils/helpers";

const ADMIN_SECRET_PATH = process.env.NEXT_PUBLIC_ADMIN_SECRET_PATH || "admin-panel-x7k9m2";

export default function AdminLoginPage() {
  const locale = "ar"; // Will be determined from URL
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || `/${locale}/${ADMIN_SECRET_PATH}/dashboard`;
  const { t } = useLanguage();

  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`/${locale}/${ADMIN_SECRET_PATH}/api/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "فشل في تسجيل الدخول");
      }

      // Set auth cookie via API
      await fetch(`/${locale}/${ADMIN_SECRET_PATH}/api/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set-cookie" }),
      });

      toast({
        title: locale === 'ar' ? 'مرحباً بك!' : 'Welcome!',
        description: locale === 'ar' ? 'تم تسجيل الدخول بنجاح' : 'Logged in successfully',
        variant: 'success',
      });

      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل في تسجيل الدخول");
      toast({
        title: locale === 'ar' ? 'خطأ' : 'Error',
        description: err instanceof Error ? err.message : "فشل في تسجيل الدخول",
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-youtube-500">
            <Youtube className="h-8 w-8 text-white" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl">
            {locale === 'ar' ? 'دخول الإدارة' : 'Admin Login'}
          </CardTitle>
          <CardDescription>
            {locale === 'ar'
              ? 'أدخل كلمة المرور للوصول إلى لوحة التحكم'
              : 'Enter password to access the admin dashboard'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Label htmlFor="password" className="sr-only">
                {locale === 'ar' ? 'كلمة المرور' : 'Password'}
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground rtl:left-auto rtl:right-3" aria-hidden="true" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={locale === 'ar' ? 'كلمة المرور' : 'Password'}
                  disabled={loading}
                  className={cn("pl-10 pr-12 rtl:pl-4 rtl:pr-10", error && "border-destructive")}
                  autoComplete="current-password"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground rtl:right-auto rtl:left-3"
                  aria-label={showPassword ? (locale === 'ar' ? 'إخفاء كلمة المرور' : 'Hide password') : (locale === 'ar' ? 'إظهار كلمة المرور' : 'Show password')}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {error && (
                <p className="mt-1.5 text-sm text-destructive flex items-center gap-1" role="alert">
                  <AlertCircle className="h-3 w-3" aria-hidden="true" />
                  {error}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" aria-hidden="true" />
                  {locale === 'ar' ? 'جاري الدخول...' : 'Signing in...'}
                </>
              ) : (
                locale === 'ar' ? 'دخول' : 'Sign In'
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            <p>{locale === 'ar' ? 'YouTube Connect - لوحة الإدارة' : 'YouTube Connect - Admin Panel'}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}