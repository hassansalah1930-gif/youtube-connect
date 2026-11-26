"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/helpers";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { ChevronDown, ChevronRight, LayoutDashboard, Tv, Clock, FolderTree, Settings, HelpCircle, Flag, LogOut, UserShield } from "lucide-react";
import { ADMIN_NAV_ITEMS } from "@/lib/constants";
import { useLanguage } from "@/components/providers/language-provider";

interface AdminSidebarProps {
  className?: string;
}

export function AdminSidebar({ className }: AdminSidebarProps) {
  const pathname = usePathname();
  const { locale, t } = useLanguage();
  const [collapsed, setCollapsed] = React.useState(false);
  const [openSubmenu, setOpenSubmenu] = React.useState<string | null>(null);

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + "/");
  };

  const isSubmenuActive = (items: typeof ADMIN_NAV_ITEMS) => {
    return items.some(item => isActive(item.href));
  };

  // Group admin items with submenus
  const navGroups = [
    {
      label: t("admin.dashboard") || "Dashboard",
      items: [
        { key: "dashboard", href: "/dashboard", icon: LayoutDashboard, label: t("admin.dashboard") },
      ],
    },
    {
      label: t("admin.channels.title") || "Channels",
      items: [
        { key: "channels", href: "/channels", icon: Tv, label: t("admin.channels.tabs.all") },
        { key: "pending", href: "/channels/pending", icon: Clock, label: t("admin.channels.tabs.pending") },
        // Featured and other tabs could be filtered views
      ],
    },
    {
      label: "Management",
      items: [
        { key: "categories", href: "/categories", icon: FolderTree, label: t("admin.categories.title") },
        { key: "settings", href: "/settings", icon: Settings, label: t("admin.settings.title") },
        { key: "faq", href: "/faq", icon: HelpCircle, label: t("admin.faq.title") },
        { key: "reports", href: "/reports", icon: Flag, label: t("admin.reports.title") },
      ],
    },
  ];

  const renderNavItem = (item: typeof ADMIN_NAV_ITEMS[0], isCollapsed: boolean) => {
    const active = isActive(item.href);
    const Icon = item.icon;

    return (
      <Link
        key={item.key}
        href={`/${locale}${item.href}`}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
          active
            ? "bg-primary/10 text-primary"
            : "text-muted-foreground hover:text-foreground hover:bg-accent",
          isCollapsed && "justify-center px-2"
        )}
        aria-current={active ? "page" : undefined}
        title={isCollapsed ? (locale === "ar" ? item.label_ar : item.label_en) : undefined}
      >
        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        {!isCollapsed && <span>{locale === "ar" ? item.label_ar : item.label_en}</span>}
      </Link>
    );
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-full border-r bg-card transition-all duration-300 flex flex-col",
        collapsed ? "w-16" : "w-64",
        className
      )}
      role="navigation"
      aria-label={t("admin.sidebar") || "Admin sidebar"}
    >
      {/* Logo */}
      <div className={cn("flex h-16 items-center justify-between px-4 border-b", collapsed && "justify-center")}>
        <Link href={`/${locale}/dashboard`} className="flex items-center gap-2 rtl:gap-reverse" aria-label="Dashboard">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-youtube-500">
            <UserShield className="h-5 w-5 text-white" aria-hidden="true" />
          </div>
          {!collapsed && (
            <span className="text-xl font-bold text-foreground">Admin</span>
          )}
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? t("common.expand") : t("common.collapse")}
          aria-expanded={!collapsed}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Main admin navigation">
        {navGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="space-y-1">
            {!collapsed && (
              <h3 className="px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {group.label}
              </h3>
            )}
            {group.items.map((item) => renderNavItem(item, collapsed))}
            {groupIndex < navGroups.length - 1 && !collapsed && <Separator className="my-2" />}
          </div>
        ))}

        {/* Logout */}
        <div className="pt-4 border-t">
          {!collapsed ? (
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              onClick={() => {
                // Handle logout
                if (typeof window !== 'undefined') {
                  localStorage.removeItem('admin-auth');
                  window.location.href = `/${locale}`;
                }
              }}
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
              <span>{t("admin.logout")}</span>
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              className="mx-auto text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  localStorage.removeItem('admin-auth');
                  window.location.href = `/${locale}`;
                }
              }}
              aria-label={t("admin.logout")}
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </Button>
          )}
        </div>
      </nav>

      {/* Collapsed footer hint */}
      {collapsed && (
        <div className="p-3 border-t">
          <Button
            variant="ghost"
            size="icon"
            className="mx-auto"
            onClick={() => setCollapsed(false)}
            aria-label={t("common.expand")}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </aside>
  );
}