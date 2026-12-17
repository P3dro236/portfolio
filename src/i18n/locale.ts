export type Locale = 'pt' | 'en';

export const LOCALE_STORAGE_KEY = 'portfolio:locale';

function normalizeLocaleTag(tag: string | null | undefined): Locale | null {
  if (!tag) return null;
  const trimmed = tag.trim().toLowerCase();
  if (!trimmed) return null;
  if (trimmed === 'pt' || trimmed.startsWith('pt-') || trimmed.startsWith('pt_')) {
    return 'pt';
  }
  if (trimmed === 'en' || trimmed.startsWith('en-') || trimmed.startsWith('en_')) {
    return 'en';
  }
  return null;
}

/**
 * Detects locale from browser preferences:
 * - Any Portuguese locale (`pt`, `pt-BR`, `pt-PT`, ...) resolves to `'pt'`.
 * - Any non-Portuguese browser language resolves to `'en'`.
 */
export function detectBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') {
    return 'pt';
  }

  const candidates: string[] = [];
  if (Array.isArray(navigator.languages)) {
    for (const lang of navigator.languages) {
      if (typeof lang === 'string' && lang.trim().length > 0) {
        candidates.push(lang.trim());
      }
    }
  }
  if (typeof navigator.language === 'string' && navigator.language.trim().length > 0) {
    candidates.push(navigator.language.trim());
  }

  const primary = candidates[0];
  if (!primary) {
    return 'pt';
  }

  return /^pt(?:[-_]|$)/i.test(primary) ? 'pt' : 'en';
}

export function readQueryLocale(): Locale | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    return normalizeLocaleTag(params.get('lang'));
  } catch {
    return null;
  }
}

export function readStoredLocale(): Locale | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return stored === 'pt' || stored === 'en' ? stored : null;
  } catch {
    return null;
  }
}

export function persistLocalePreference(locale: Locale): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }

  // Keep ?lang= synchronized only if the visitor arrived with an explicit ?lang= param
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', locale);
      window.history.replaceState(window.history.state, '', url.toString());
    }
  } catch {
    // Ignore restricted history environments
  }
}

/**
 * Resolution priority:
 * 1. Explicit URL query (`?lang=pt|en`)
 * 2. Persisted user preference (`localStorage`)
 * 3. Browser language (`pt*` -> `'pt'`, anything else -> `'en'`)
 */
export function resolveInitialLocale(): Locale {
  return readQueryLocale() ?? readStoredLocale() ?? detectBrowserLocale();
}
