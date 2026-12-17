import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { persistLocalePreference, resolveInitialLocale } from './locale';
import type { Locale } from './locale';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

const DOCUMENT_META: Record<
  Locale,
  { lang: string; title: string; description: string; ogTitle: string; ogDescription: string }
> = {
  pt: {
    lang: 'pt-BR',
    title: 'Pedro Henrique Gonçalves — Portfólio',
    description:
      'Portfólio de Pedro Henrique Gonçalves — Desenvolvedor Front-end Júnior em Uberaba, MG. Projetos reais em React, TypeScript, Tailwind CSS, Node.js e PostgreSQL.',
    ogTitle: 'Pedro Henrique Gonçalves — Portfólio Front-end Júnior',
    ogDescription:
      'Desenvolvedor front-end júnior. Projetos em produção, aplicativo desktop em Electron, APIs em Node.js/PostgreSQL e simulação local de agentes de IA.',
  },
  en: {
    lang: 'en',
    title: 'Pedro Henrique Gonçalves — Portfolio',
    description:
      'Portfolio of Pedro Henrique Gonçalves — Junior Front-end Developer based in Brazil. Real projects built with React, TypeScript, Tailwind CSS, Node.js, and PostgreSQL.',
    ogTitle: 'Pedro Henrique Gonçalves — Junior Front-end Portfolio',
    ogDescription:
      'Junior front-end developer building React interfaces, Electron desktop tools, Node.js/PostgreSQL APIs, and structured AI-assisted engineering workflows.',
  },
};

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale?: Locale;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(() => initialLocale ?? resolveInitialLocale());

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    persistLocalePreference(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'pt' ? 'en' : 'pt');
  }, [locale, setLocale]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const meta = DOCUMENT_META[locale];
    document.documentElement.lang = meta.lang;
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl) ogTitleEl.setAttribute('content', meta.ogTitle);

    const ogDescEl = document.querySelector('meta[property="og:description"]');
    if (ogDescEl) ogDescEl.setAttribute('content', meta.ogDescription);
  }, [locale]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      toggleLocale,
    }),
    [locale, setLocale, toggleLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/**
 * Returns the active locale and setters.
 * Falls back safely to `resolveInitialLocale()` when a component is rendered
 * standalone in isolated unit tests without `<LocaleProvider>`.
 */
export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  const [fallbackLocale, setFallbackLocale] = useState<Locale>(() =>
    ctx ? 'pt' : resolveInitialLocale(),
  );

  const setFallback = useCallback((next: Locale) => {
    setFallbackLocale(next);
    persistLocalePreference(next);
  }, []);

  const toggleFallback = useCallback(() => {
    setFallback(fallbackLocale === 'pt' ? 'en' : 'pt');
  }, [fallbackLocale, setFallback]);

  if (ctx) {
    return ctx;
  }

  return {
    locale: fallbackLocale,
    setLocale: setFallback,
    toggleLocale: toggleFallback,
  };
}
