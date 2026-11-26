import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: { locale: string };
}

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? 'YouTube Connect - اكتشف قنوات يوتيوب جديدة' : 'YouTube Connect - Discover New YouTube Channels',
    description: locale === 'ar'
      ? 'منصة مجانية لاكتشاف قنوات يوتيوب جديدة وعرض قناتك لجمهور مهتم. تصفح آلاف القنوات في مكان واحد.'
      : 'Free platform to discover new YouTube channels and showcase yours to interested audiences. Browse thousands of channels in one place.',
    alternates: {
      languages: {
        ar: '/ar',
        en: '/en',
      },
    },
  };
}

export default function LocaleLayout({ children, params }: LocaleLayoutProps) {
  return (
    <>
      {children}
    </>
  );
}