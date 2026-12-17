import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';
import { BrandMark, CloseIcon, MenuIcon } from './Icons';

const NAV_IDS = ['sobre', 'competencias', 'projetos', 'demo-stage', 'experiencia', 'contato'] as const;

const HEADER_COPY: Record<
  Locale,
  {
    navAria: string;
    mobileNavAria: string;
    langGroupAria: string;
    toggleToOtherAria: string;
    contactLabel: string;
    closeMenuAria: string;
    openMenuAria: string;
    closeLabel: string;
    menuLabel: string;
    drawerLangHeading: string;
    navLabels: Record<(typeof NAV_IDS)[number], string>;
  }
> = {
  pt: {
    navAria: 'Navegação principal do portfólio',
    mobileNavAria: 'Menu de navegação mobile',
    langGroupAria: 'Selecionar idioma do portfólio',
    toggleToOtherAria: 'Mudar idioma para inglês (EN)',
    contactLabel: 'Contato',
    closeMenuAria: 'Fechar menu de navegação',
    openMenuAria: 'Abrir menu de navegação',
    closeLabel: 'Fechar',
    menuLabel: 'Menu',
    drawerLangHeading: 'Idioma',
    navLabels: {
      sobre: 'Sobre',
      competencias: 'Competências',
      projetos: 'Projetos',
      'demo-stage': 'Demo de IA',
      experiencia: 'Trajetória',
      contato: 'Contato',
    },
  },
  en: {
    navAria: 'Main portfolio navigation',
    mobileNavAria: 'Mobile navigation menu',
    langGroupAria: 'Select portfolio language',
    toggleToOtherAria: 'Switch language to Portuguese (PT)',
    contactLabel: 'Contact',
    closeMenuAria: 'Close navigation menu',
    openMenuAria: 'Open navigation menu',
    closeLabel: 'Close',
    menuLabel: 'Menu',
    drawerLangHeading: 'Language',
    navLabels: {
      sobre: 'About',
      competencias: 'Skills',
      projetos: 'Projects',
      'demo-stage': 'AI Demo',
      experiencia: 'Experience',
      contato: 'Contact',
    },
  },
};

export function PlatformHeader() {
  const { locale, setLocale, toggleLocale } = useLocale();
  const copy = HEADER_COPY[locale];
  const [activeId, setActiveId] = useState<string>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const ids = ['inicio', ...NAV_IDS];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
          return;
        }
        event.preventDefault();
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const mediaQuery =
      typeof window.matchMedia === 'function' ? window.matchMedia('(min-width: 1024px)') : null;
    const handleDesktopChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileMenuOpen(false);
      }
    };
    mediaQuery?.addEventListener?.('change', handleDesktopChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      mediaQuery?.removeEventListener?.('change', handleDesktopChange);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="mobile-header-bar sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#0e0f0e]/97 [transform:translateZ(0)] [contain:layout_style]">
      <div className="mobile-header-inner mx-auto flex max-w-[1320px] items-center justify-between gap-2 px-4 py-1.5 sm:gap-3 sm:px-8 sm:py-3">
        <a
          href="#inicio"
          onClick={() => setMobileMenuOpen(false)}
          className="inline-flex min-h-[44px] min-w-0 items-center gap-2 transition-transform duration-150 active:scale-[0.98] sm:min-h-[36px] sm:gap-2.5"
        >
          <BrandMark data-testid="header-brand-mark" className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
          <span className="truncate text-[13px] font-medium tracking-tight text-[var(--text-primary)] sm:text-sm">
            Pedro Henrique Gonçalves
          </span>
        </a>

        {/* Desktop navigation + Language Switcher (>= 1024px) */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <nav
            aria-label={copy.navAria}
            className="flex shrink-0 items-center gap-1.5 text-xs"
          >
            {NAV_IDS.map((id) => {
              const label = copy.navLabels[id];
              const isActive = activeId === id;
              const isPrimary = id === 'demo-stage';

              return (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative inline-flex min-h-[36px] items-center whitespace-nowrap rounded-md px-3 py-1.5 transition-[color,border-color,transform] duration-200 ease-out active:scale-[0.97] ${
                    isPrimary
                      ? 'border border-[var(--border-strong)] bg-[var(--bg-surface)] font-medium text-[var(--text-primary)] hover:border-[var(--accent)]'
                      : isActive
                        ? 'text-[var(--accent)] after:absolute after:right-3 after:bottom-1 after:left-3 after:h-[1.5px] after:origin-left after:scale-x-100 after:bg-[var(--accent)] after:transition-transform after:duration-200 after:ease-out'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] after:absolute after:right-3 after:bottom-1 after:left-3 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-[var(--accent)] after:transition-transform after:duration-200 after:ease-out'
                  }`}
                >
                  {label}
                </a>
              );
            })}
          </nav>

          <span aria-hidden="true" className="h-4 w-px bg-[var(--border-hairline)]" />

          <div
            role="group"
            data-testid="language-switcher"
            aria-label={copy.langGroupAria}
            className="inline-flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] p-0.5 font-mono text-[11px]"
          >
            <button
              type="button"
              data-testid="lang-toggle-pt"
              aria-label="Português (PT)"
              aria-pressed={locale === 'pt'}
              lang="pt-BR"
              onClick={() => setLocale('pt')}
              className={`inline-flex min-h-[30px] cursor-pointer items-center rounded-[4px] px-2 font-medium transition-colors ${
                locale === 'pt'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] ring-1 ring-[var(--accent)]/40'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              PT
            </button>
            <button
              type="button"
              data-testid="lang-toggle-en"
              aria-label="English (EN)"
              aria-pressed={locale === 'en'}
              lang="en"
              onClick={() => setLocale('en')}
              className={`inline-flex min-h-[30px] cursor-pointer items-center rounded-[4px] px-2 font-medium transition-colors ${
                locale === 'en'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] ring-1 ring-[var(--accent)]/40'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Mobile & Tablet quick actions (< 1024px) */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
          <button
            type="button"
            data-testid="mobile-lang-toggle"
            aria-label={copy.toggleToOtherAria}
            onClick={toggleLocale}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2 font-mono text-[11px] font-medium transition-colors hover:border-[var(--border-strong)] active:scale-[0.97]"
          >
            <span className={locale === 'pt' ? 'font-semibold text-[var(--accent)]' : 'text-[var(--text-muted)]'}>
              PT
            </span>
            <span aria-hidden="true" className="text-[var(--border-strong)]">
              /
            </span>
            <span className={locale === 'en' ? 'font-semibold text-[var(--accent)]' : 'text-[var(--text-muted)]'}>
              EN
            </span>
          </button>

          <a
            href="#contato"
            onClick={() => setMobileMenuOpen(false)}
            aria-current={activeId === 'contato' ? 'location' : undefined}
            className={`hidden min-h-[44px] items-center rounded-md border px-3 py-1.5 text-xs font-medium transition-colors sm:inline-flex ${
              activeId === 'contato'
                ? 'border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]'
            }`}
          >
            {copy.contactLabel}
          </a>

          <button
            ref={menuButtonRef}
            type="button"
            data-testid="mobile-menu-toggle"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileMenuOpen ? copy.closeMenuAria : copy.openMenuAria}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
          >
            {mobileMenuOpen ? (
              <CloseIcon className="h-4 w-4" />
            ) : (
              <MenuIcon className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {mobileMenuOpen ? copy.closeLabel : copy.menuLabel}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet expandable drawer (< 1024px) */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-menu"
          data-testid="mobile-nav-menu"
          aria-label={copy.mobileNavAria}
          className="border-t border-[var(--border-hairline)] bg-[#0e0f0e] px-4 py-3 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_IDS.map((id) => {
              const label = copy.navLabels[id];
              const isActive = activeId === id;
              return (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-md px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-surface)] font-medium text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/60 hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {copy.drawerLangHeading}
            </span>
            <div
              role="group"
              aria-label={copy.langGroupAria}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] p-1 font-mono text-xs"
            >
              <button
                type="button"
                aria-pressed={locale === 'pt'}
                lang="pt-BR"
                onClick={() => {
                  setLocale('pt');
                  setMobileMenuOpen(false);
                }}
                className={`inline-flex min-h-[44px] cursor-pointer items-center rounded px-3 font-medium transition-colors ${
                  locale === 'pt'
                    ? 'bg-[var(--bg-surface)] text-[var(--accent)] ring-1 ring-[var(--accent)]/40'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Português (PT)
              </button>
              <button
                type="button"
                aria-pressed={locale === 'en'}
                lang="en"
                onClick={() => {
                  setLocale('en');
                  setMobileMenuOpen(false);
                }}
                className={`inline-flex min-h-[44px] cursor-pointer items-center rounded px-3 font-medium transition-colors ${
                  locale === 'en'
                    ? 'bg-[var(--bg-surface)] text-[var(--accent)] ring-1 ring-[var(--accent)]/40'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                English (EN)
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
