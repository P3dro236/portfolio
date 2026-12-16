import { useEffect, useRef, useState } from 'react';
import { CloseIcon, MenuIcon } from './Icons';

const NAV_ITEMS = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'competencias', label: 'Competências' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'demo-stage', label: 'IA Agêntica' },
  { id: 'experiencia', label: 'Trajetória' },
  { id: 'contato', label: 'Contato' },
];

export function PlatformHeader() {
  const [activeId, setActiveId] = useState<string>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const ids = ['inicio', ...NAV_ITEMS.map((item) => item.id)];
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
      <div className="mobile-header-inner mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-1.5 sm:px-8 sm:py-3">
        <a
          href="#inicio"
          onClick={() => setMobileMenuOpen(false)}
          className="inline-flex min-h-[44px] min-w-0 items-center gap-2.5 transition-transform duration-150 active:scale-[0.98] sm:min-h-[36px]"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-editorial)]"
          />
          <span className="truncate text-sm font-medium tracking-tight text-[var(--text-primary)]">
            Pedro Henrique Gonçalves
          </span>
        </a>

        {/* Desktop navigation (>= 1024px) */}
        <nav
          aria-label="Navegação principal do portfólio"
          className="hidden shrink-0 items-center gap-2 text-xs lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            const isPrimary = item.id === 'demo-stage';

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? 'location' : undefined}
                className={`relative inline-flex min-h-[36px] items-center whitespace-nowrap rounded-md px-3 py-1.5 transition-[color,border-color,transform] duration-200 ease-out active:scale-[0.97] ${
                  isPrimary
                    ? 'border border-[var(--border-strong)] bg-[var(--bg-surface)] font-medium text-[var(--text-primary)] hover:border-[var(--accent)]'
                    : isActive
                      ? 'text-[var(--accent)] after:absolute after:right-3 after:bottom-1 after:left-3 after:h-[1.5px] after:origin-left after:scale-x-100 after:bg-[var(--accent)] after:transition-transform after:duration-200 after:ease-out'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] after:absolute after:right-3 after:bottom-1 after:left-3 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-[var(--accent)] after:transition-transform after:duration-200 after:ease-out'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Mobile & Tablet quick actions (< 1024px) */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <a
            href="#contato"
            onClick={() => setMobileMenuOpen(false)}
            aria-current={activeId === 'contato' ? 'location' : undefined}
            className={`inline-flex min-h-[44px] items-center rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              activeId === 'contato'
                ? 'border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]'
            }`}
          >
            Contato
          </a>

          <button
            ref={menuButtonRef}
            type="button"
            data-testid="mobile-menu-toggle"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
          >
            {mobileMenuOpen ? (
              <CloseIcon className="h-4 w-4" />
            ) : (
              <MenuIcon className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">{mobileMenuOpen ? 'Fechar' : 'Menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet expandable drawer (< 1024px) */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-menu"
          data-testid="mobile-nav-menu"
          aria-label="Menu de navegação mobile"
          className="border-t border-[var(--border-hairline)] bg-[#0e0f0e] px-4 py-3 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-md px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-surface)] font-medium text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/60 hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{item.label}</span>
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
        </nav>
      )}
    </header>
  );
}
