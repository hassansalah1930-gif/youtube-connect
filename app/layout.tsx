import type { Metadata, Viewport } from "next";
import { Inter, Tajawal } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { LanguageProvider, useInitialLocale } from "@/components/providers/language-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Toaster } from "@/components/ui/toast";
import { DEFAULT_SEO } from "@/lib/constants";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const tajaawal = Tajawal({
  subsets: ["arabic"],
  variable: "--font-tajawal",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1e33" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: DEFAULT_SEO.title_ar,
    template: `%s | ${DEFAULT_SEO.site_name}`,
  },
  description: DEFAULT_SEO.description_ar,
  keywords: DEFAULT_SEO.keywords_ar,
  authors: [{ name: "YouTube Connect" }],
  creator: "YouTube Connect",
  publisher: "YouTube Connect",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "ar_SA",
    url: DEFAULT_SEO.site_name,
    siteName: DEFAULT_SEO.site_name,
    title: DEFAULT_SEO.title_ar,
    description: DEFAULT_SEO.description_ar,
    images: [
      {
        url: DEFAULT_SEO.og_image,
        width: 1200,
        height: 630,
        alt: DEFAULT_SEO.site_name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_SEO.title_ar,
    description: DEFAULT_SEO.description_ar,
    images: [DEFAULT_SEO.og_image],
    creator: DEFAULT_SEO.twitter_handle,
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

function ThemeScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
          (function() {
            try {
              var theme = localStorage.getItem('theme');
              var systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
              var effectiveTheme = theme || systemTheme;
              document.documentElement.classList.toggle('dark', effectiveTheme === 'dark');
              document.documentElement.setAttribute('data-theme', effectiveTheme);
            } catch (e) {}
          })();
        `,
      }}
    />
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialLocale = useInitialLocale();
  const dir = initialLocale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={initialLocale} dir={dir} suppressHydrationWarning>
      <head>
        <ThemeScript />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body
        className={`${inter.variable} ${tajaawal.variable} antialiased bg-background text-foreground`}
        style={{
          fontFamily: initialLocale === "ar" ? "var(--font-tajawal), system-ui, sans-serif" : "var(--font-inter), system-ui, sans-serif",
        }}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <LanguageProvider initialLocale={initialLocale}>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-background"
            >
              تخطي للمحتوى الرئيسي
            </a>
            <Header />
            <main id="main-content" className="min-h-screen pt-16">
              {children}
            </main>
            <Footer />
            <Toaster
              position="top-right"
              toastOptions={{
                className: "rtl:origin-top-right",
              }}
            />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}