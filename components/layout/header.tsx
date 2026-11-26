"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Sun, Moon, Globe, Youtube } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/components/providers/language-provider";
import { useTheme } from "next-themes";
import { PUBLIC_NAV_ITEMS } from "@/lib/constants";
import { locales, type Locale, localeNames } from "@/lib/i18n/config";

export function Header() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-background/95 backdrop-blur-sm shadow-sm border-b"
          : "bg-transparent"
      )}
      role="banner"
    >
      <nav
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        aria-label={t("navigation.main") || "Main navigation"}
      >
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            href={`/${locale}`}
            className="flex items-center space-x-2 rtl:space-x-reverse"
            aria-label={t("common.home") || "Home"}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-youtube-500">
              <Youtube className="h-5 w-5 text-white" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold text-foreground">
              YouTube Connect
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:space-x-1 rtl:space-x-reverse">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={`/${locale}${item.href}`}
                className={cn(
                  "px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                {locale === "ar" ? item.label_ar : item.label_en}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            {/* Language Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  aria-label={t("common.language") || "Language"}
                >
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline-block mx-1">
                    {locale === "ar" ? "العربية" : "English"}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                {locales.map((loc) => (
                  <DropdownMenuItem
                    key={loc}
                    onSelect={() => setLocale(loc)}
                    className={cn(
                      locale === loc && "bg-primary/10 text-primary"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span>{localeNames[loc].nativeName}</span>
                      {locale === loc && <span className="text-primary">✓</span>}
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={t("common.dark_mode") || "Toggle theme"}
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" aria-hidden="true" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" aria-hidden="true" />
            </Button>

            {/* Add Channel CTA */}
            <Link href={`/${locale}/add-channel`}>
              <Button variant="youtube" size="lg" className="hidden sm:inline-flex">
                <span className="flex items-center space-x-2">
                  <Youtube className="h-4 w-4" aria-hidden="true" />
                  <span>{t("navigation.add_channel") || "أضف قناتك"}</span>
                </span>
              </Button>
            </Link>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden h-9 w-9"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? t("common.close_menu") : t("common.open_menu")}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div
            id="mobile-menu"
            className="md:hidden py-4 border-t animate-slide-down"
            role="navigation"
            aria-label={t("navigation.mobile") || "Mobile navigation"}
          >
            <div className="flex flex-col space-y-2">
              {PUBLIC_NAV_ITEMS.map((item) => (
                <Link
                  key={item.key}
                  href={`/${locale}${item.href}`}
                  className={cn(
                    "px-3 py-2 rounded-md text-base font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                >
                  {locale === "ar" ? item.label_ar : item.label_en}
                </Link>
              ))}
              <div className="pt-2 border-t" />
              <Link
                href={`/${locale}/add-channel`}
                onClick={() => setMobileMenuOpen(false)}
                className="text-center"
              >
                <Button variant="youtube" className="w-full">
                  <span className="flex items-center justify-center space-x-2">
                    <Youtube className="h-4 w-4" aria-hidden="true" />
                    <span>{t("navigation.add_channel") || "أضف قناتك"}</span>
                  </span>
                </Button>
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}