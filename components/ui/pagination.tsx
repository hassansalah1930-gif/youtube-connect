"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: (page: number) => string;
  locale: 'ar' | 'en';
  showPages?: number;
}

export function Pagination({
  currentPage,
  totalPages,
  baseUrl,
  locale,
  showPages = 5,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: (number | string)[] = [];
  let start = Math.max(1, currentPage - Math.floor(showPages / 2));
  let end = Math.min(totalPages, start + showPages - 1);

  if (end - start + 1 < showPages) {
    start = Math.max(1, end - showPages + 1);
  }

  // Add first page and ellipsis if needed
  if (start > 1) {
    pages.push(1);
    if (start > 2) pages.push('...');
  }

  // Add page numbers
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  // Add last page and ellipsis if needed
  if (end < totalPages) {
    if (end < totalPages - 1) pages.push('...');
    pages.push(totalPages);
  }

  const hasPrevPage = currentPage > 1;
  const hasNextPage = currentPage < totalPages;

  return (
    <nav className="flex items-center gap-1" aria-label={locale === 'ar' ? 'ترقيم الصفحات' : 'Pagination'}>
      {/* Previous */}
      <Link
        href={baseUrl(currentPage - 1)}
        className={cn(
          "btn-secondary p-2 rounded-lg",
          !hasPrevPage && "opacity-50 pointer-events-none"
        )}
        aria-label={locale === 'ar' ? 'الصفحة السابقة' : 'Previous page'}
        aria-disabled={!hasPrevPage}
        tabIndex={!hasPrevPage ? -1 : undefined}
      >
        <ChevronRight className={cn("h-4 w-4", locale === 'ar' ? 'rotate-180' : '')} aria-hidden="true" />
      </Link>

      {/* Page Numbers */}
      {pages.map((page, index) =>
        page === '...' ? (
          <span key={`ellipsis-${index}`} className="px-2 text-muted-foreground" aria-hidden="true">
            ...
          </span>
        ) : (
          <Link
            key={page}
            href={baseUrl(page as number)}
            className={cn(
              "btn-secondary px-3 py-2 rounded-lg min-w-[40px] text-center",
              page === currentPage && "bg-primary text-primary-foreground"
            )}
            aria-label={`${locale === 'ar' ? 'صفحة' : 'Page'} ${page}`}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </Link>
        )
      )}

      {/* Next */}
      <Link
        href={baseUrl(currentPage + 1)}
        className={cn(
          "btn-secondary p-2 rounded-lg",
          !hasNextPage && "opacity-50 pointer-events-none"
        )}
        aria-label={locale === 'ar' ? 'الصفحة التالية' : 'Next page'}
        aria-disabled={!hasNextPage}
        tabIndex={!hasNextPage ? -1 : undefined}
      >
        <ChevronLeft className={cn("h-4 w-4", locale === 'ar' ? 'rotate-180' : '')} aria-hidden="true" />
      </Link>
    </nav>
  );
}

// Skeleton Component
import { cn } from "@/lib/utils/helpers";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded bg-muted", className)}
      {...props}
    />
  );
}