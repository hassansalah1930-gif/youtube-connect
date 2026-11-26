// YouTube Connect - i18n Dictionary Loader

import type { Locale } from '@/lib/i18n/config';

// Dictionary cache
const dictionaries: Record<Locale, Record<string, any>> = {
  ar: {} as any,
  en: {} as any,
};

let loaded: Record<Locale, boolean> = { ar: false, en: false };

// Import dictionaries dynamically
async function loadDictionary(locale: Locale): Promise<Record<string, any>> {
  if (loaded[locale]) {
    return dictionaries[locale];
  }

  try {
    const dict = await import(`@/lib/i18n/dictionaries/${locale}.json`);
    dictionaries[locale] = dict.default || dict;
    loaded[locale] = true;
    return dictionaries[locale];
  } catch (error) {
    console.error(`Failed to load dictionary for ${locale}:`, error);
    // Fallback to English if Arabic fails
    if (locale !== 'en') {
      return loadDictionary('en');
    }
    return {};
  }
}

// Get nested value from object using dot notation
function getNestedValue(obj: Record<string, any>, path: string): string {
  const keys = path.split('.');
  let current: any = obj;

  for (const key of keys) {
    if (current === null || current === undefined) {
      return path; // Return key as fallback
    }
    current = current[key];
  }

  return typeof current === 'string' ? current : path;
}

// Translation function
export async function t(
  key: string,
  locale: Locale = 'ar',
  params?: Record<string, string | number>
): Promise<string> {
  const dict = await loadDictionary(locale);
  let translation = getNestedValue(dict, key);

  // Replace parameters if provided
  if (params) {
    Object.entries(params).forEach(([param, value]) => {
      translation = translation.replace(new RegExp(`\\{${param}\\}`, 'g'), String(value));
    });
  }

  return translation;
}

// Synchronous version (for use when dictionary is already loaded)
export function tSync(
  key: string,
  locale: Locale = 'ar',
  params?: Record<string, string | number>
): string {
  const dict = dictionaries[locale] || {};
  let translation = getNestedValue(dict, key);

  if (params) {
    Object.entries(params).forEach(([param, value]) => {
      translation = translation.replace(new RegExp(`\\{${param}\\}`, 'g'), String(value));
    });
  }

  return translation;
}

// Preload dictionaries
export async function preloadDictionaries(): Promise<void> {
  await Promise.all([
    loadDictionary('ar'),
    loadDictionary('en'),
  ]);
}

// Get all translations for a namespace (e.g., 'common', 'navigation')
export async function getNamespace(
  namespace: string,
  locale: Locale = 'ar'
): Promise<Record<string, string>> {
  const dict = await loadDictionary(locale);
  return dict[namespace] || {};
}

// Helper to create typed translation function for a namespace
export async function createNamespaceTranslator(
  namespace: string,
  locale: Locale = 'ar'
) {
  const dict = await getNamespace(namespace, locale);

  return (key: string, params?: Record<string, string | number>) => {
    let translation = dict[key] || `${namespace}.${key}`;

    if (params) {
      Object.entries(params).forEach(([param, value]) => {
        translation = translation.replace(new RegExp(`\\{${param}\\}`, 'g'), String(value));
      });
    }

    return translation;
  };
}

// React hook for client-side translations (to be used with context)
// This is a placeholder - actual implementation will use React Context
export function useTranslations(locale: Locale) {
  // This will be implemented with React Context in the provider
  return {
    t: (key: string, params?: Record<string, string | number>) => tSync(key, locale, params),
    locale,
  };
}