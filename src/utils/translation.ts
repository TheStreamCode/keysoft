import { en } from '../locales/en';

export type TranslationFn = (key: string, params?: Record<string, string | number>) => string;

function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) {
    return template;
  }

  return Object.entries(params).reduce((acc, [paramKey, value]) => {
    return acc.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(value));
  }, template);
}

// English keeps service-generated messages readable before the language provider mounts
// and in tests that exercise services in isolation.
const defaultTranslator: TranslationFn = (key, params) => {
  const template = (en as Record<string, string>)[key];
  return template ? interpolate(template, params) : key;
};

let translator: TranslationFn = defaultTranslator;

/**
 * Installs the active translator. LanguageProvider calls this whenever the effective
 * language changes so services can emit localized user-facing messages without
 * importing React context.
 */
export function setTranslator(nextTranslator: TranslationFn): void {
  translator = nextTranslator;
}

export function resetTranslator(): void {
  translator = defaultTranslator;
}

export function translate(key: string, params?: Record<string, string | number>): string {
  try {
    return translator(key, params) || defaultTranslator(key, params);
  } catch {
    return defaultTranslator(key, params);
  }
}
