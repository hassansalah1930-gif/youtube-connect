"use client";

import * as React from "react";
import Link from "next/link";
import { Youtube, Facebook, Twitter, Instagram, Linkedin, Mail, MapPin, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/providers/language-provider";
import { PUBLIC_NAV_ITEMS } from "@/lib/constants";
import { DEFAULT_SEO } from "@/lib/constants";

export function Footer() {
  const { locale, t } = useLanguage();

  const currentYear = new Date().getFullYear();
  const socialLinks = [
    { href: DEFAULT_SEO.social_facebook, icon: Facebook, label: "Facebook" },
    { href: DEFAULT_SEO.social_twitter, icon: Twitter, label: "Twitter" },
    { href: DEFAULT_SEO.social_instagram, icon: Instagram, label: "Instagram" },
    { href: DEFAULT_SEO.social_linkedin, icon: Linkedin, label: "LinkedIn" },
    { href: DEFAULT_SEO.social_youtube, icon: Youtube, label: "YouTube" },
  ];

  const quickLinks = PUBLIC_NAV_ITEMS.slice(0, 5);
  const legalLinks = [
    { key: "privacy", label: t("footer.privacy"), href: "/privacy" },
    { key: "terms", label: t("footer.terms"), href: "/terms" },
    { key: "cookies", label: t("footer.cookies"), href: "/cookies" },
  ];
  const supportLinks = [
    { key: "faq", label: t("footer.faq"), href: "/faq" },
    { key: "report", label: t("footer.report"), href: "/report" },
    { key: "guidelines", label: t("footer.guidelines"), href: "/guidelines" },
  ];

  return (
    <footer className="border-t bg-muted/30" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="xl:grid xl:grid-cols-4 xl:gap-8">
          {/* Brand & Description */}
          <div className="space-y-6">
            <Link href={`/${locale}`} className="flex items-center space-x-2 rtl:space-x-reverse" aria-label={t("common.home")}>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-youtube-500">
                <Youtube className="h-6 w-6 text-white" aria-hidden="true" />
              </div>
              <span className="text-2xl font-bold text-foreground">YouTube Connect</span>
            </Link>
            <p className="text-base text-muted-foreground max-w-xs">
              {t("footer.description")}
            </p>
            <div className="flex space-x-4 rtl:space-x-reverse">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">
              {t("footer.quick_links")}
            </h3>
            <nav aria-label={t("footer.quick_links")}>
              <ul className="space-y-3" role="list">
                {quickLinks.map((link) => (
                  <li key={link.key}>
                    <Link
                      href={`/${locale}${link.href}`}
                      className="text-base text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {locale === "ar" ? link.label_ar : link.label_en}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Legal & Support */}
          <div className="grid grid-cols-2 gap-8 xl:col-span-1">
            <div>
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">
                {t("footer.legal")}
              </h3>
              <nav aria-label={t("footer.legal")}>
                <ul className="space-y-3" role="list">
                  {legalLinks.map((link) => (
                    <li key={link.key}>
                      <Link
                        href={`/${locale}${link.href}`}
                        className="text-base text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">
                {t("footer.support")}
              </h3>
              <nav aria-label={t("footer.support")}>
                <ul className="space-y-3" role="list">
                  {supportLinks.map((link) => (
                    <li key={link.key}>
                      <Link
                        href={`/${locale}${link.href}`}
                        className="text-base text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>

          {/* Newsletter & Contact */}
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">
                {t("footer.newsletter")}
              </h3>
              <p className="text-base text-muted-foreground mb-4">
                {t("footer.newsletter_desc")}
              </p>
              <form className="flex gap-2" action="#" onSubmit={(e) => e.preventDefault()}>
                <Input
                  type="email"
                  placeholder={t("footer.email_placeholder")}
                  className="flex-1"
                  aria-label={t("footer.email_placeholder")}
                />
                <Button type="submit" variant="youtube" className="whitespace-nowrap">
                  {t("footer.subscribe")}
                  <ArrowRight className="ml-2 h-4 w-4 rtl:-rotate-180" aria-hidden="true" />
                </Button>
              </form>
            </div>

            <div className="border-t pt-6 space-y-4">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                {t("footer.contact")}
              </h3>
              <address className="not-italic space-y-3 text-base text-muted-foreground">
                <div className="flex items-start space-x-3 rtl:space-x-reverse">
                  <Mail className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <a href={`mailto:${DEFAULT_SEO.contact_email}`} className="hover:text-foreground transition-colors">
                    {DEFAULT_SEO.contact_email}
                  </a>
                </div>
                <div className="flex items-start space-x-3 rtl:space-x-reverse">
                  <MapPin className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{locale === "ar" ? DEFAULT_SEO.contact_address_ar : DEFAULT_SEO.contact_address_en}</span>
                </div>
              </address>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 border-t pt-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <p className="text-sm text-muted-foreground text-center md:text-left">
              &copy; {currentYear} {t("footer.rights")} YouTube Connect.
            </p>
            <p className="text-sm text-muted-foreground text-center md:text-right flex items-center justify-center md:justify-end space-x-2 rtl:space-x-reverse">
              {t("footer.made_with")}
              <span className="text-red-500">♥</span>
              {t("footer.for_creators")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}