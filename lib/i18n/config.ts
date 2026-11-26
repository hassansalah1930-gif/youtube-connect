// YouTube Connect - i18n Configuration

export const locales = ['ar', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ar';

export const localeNames: Record<Locale, { name: string; nativeName: string; dir: 'rtl' | 'ltr' }> = {
  ar: { name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
  en: { name: 'English', nativeName: 'English', dir: 'ltr' },
};

export function isValidLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}

export function getLocaleDirection(locale: Locale): 'rtl' | 'ltr' {
  return localeNames[locale].dir;
}

export function getAlternateLocale(locale: Locale): Locale {
  return locale === 'ar' ? 'en' : 'ar';
}

// Pathname routing configuration
export const pathnames = {
  '/': '/',
  '/channels': { ar: '/قنوات', en: '/channels' },
  '/add-channel': { ar: '/أضف-قناة', en: '/add-channel' },
  '/about': { ar: '/عن-المنصة', en: '/about' },
  '/contact': { ar: '/تواصل-منا', en: '/contact' },
  '/channels/[id]': { ar: '/قنوات/[id]', en: '/channels/[id]' },
} as const;