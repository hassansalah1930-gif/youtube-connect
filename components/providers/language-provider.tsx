"use client";

import * as React from "react";
import { locales, type Locale, localeNames, defaultLocale } from "@/lib/i18n/config";

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  direction: 'rtl' | 'ltr';
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = React.createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({
  children,
  initialLocale = defaultLocale,
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocale] = React.useState<Locale>(initialLocale);
  const [dictionary, setDictionary] = React.useState<Record<string, any>>({});
  const [mounted, setMounted] = React.useState(false);

  // Load dictionary on locale change
  React.useEffect(() => {
    async function loadDict() {
      try {
        const dict = await import(`@/lib/i18n/dictionaries/${locale}.json`);
        setDictionary(dict.default || dict);
      } catch (error) {
        console.error(`Failed to load dictionary for ${locale}:`, error);
        if (locale !== 'en') {
          const fallback = await import('@/lib/i18n/dictionaries/en.json');
          setDictionary(fallback.default || fallback);
        }
      }
    }
    loadDict();
  }, [locale]);

  // Set mounted after first render to avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Get direction from locale
  const direction = localeNames[locale].dir;

  // Translation function
  const t = React.useCallback((key: string, params?: Record<string, string | number>) => {
    const keys = key.split('.');
    let value: any = dictionary;

    for (const k of keys) {
      if (value === null || value === undefined) {
        return key;
      }
      value = value[k];
    }

    let translation = typeof value === 'string' ? value : key;

    if (params) {
      Object.entries(params).forEach(([param, val]) => {
        translation = translation.replace(new RegExp(`\\{${param}\\}`, 'g'), String(val));
      });
    }

    return translation;
  }, [dictionary]);

  // Update document direction and lang
  React.useEffect(() => {
    if (mounted) {
      document.documentElement.dir = direction;
      document.documentElement.lang = locale;
    }
  }, [locale, direction, mounted]);

  const handleLocaleChange = (newLocale: Locale) => {
    setLocale(newLocale);
    // Store in localStorage for persistence
    if (typeof window !== 'undefined') {
      localStorage.setItem('preferred-locale', newLocale);
    }
  };

  if (!mounted) {
    return (
      <LanguageContext.Provider value={{
        locale: initialLocale,
        setLocale: handleLocaleChange,
        direction: localeNames[initialLocale].dir,
        t: (key: string) => key,
      }}>
        {children}
      </LanguageContext.Provider>
    );
  }

  return (
    <LanguageContext.Provider value={{
      locale,
      setLocale: handleLocaleChange,
      direction,
      t,
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = React.useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

// Client-side hook to get initial locale from localStorage
export function useInitialLocale(): Locale {
  const [locale, setLocale] = React.useState<Locale>(defaultLocale);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('preferred-locale') as Locale | null;
      if (stored && locales.includes(stored)) {
        setLocale(stored);
      }
    }
  }, []);

  return locale;
}