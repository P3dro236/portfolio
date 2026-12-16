import { useEffect, useState } from 'react';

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

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#0e0f0e]/97 [transform:translateZ(0)] [contain:layout_style]">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-2 sm:px-8 sm:py-3">
        <a
          href="#inicio"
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

        <nav
          aria-label="Navegação principal do portfólio"
          className="flex shrink-0 items-center gap-1 text-xs sm:gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            const isPrimary = item.id === 'demo-stage';
            const visibilityClass =
              item.id === 'projetos' || item.id === 'demo-stage'
                ? 'inline-flex'
                : item.id === 'sobre' || item.id === 'contato'
                  ? 'hidden sm:inline-flex'
                  : 'hidden lg:inline-flex';

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? 'location' : undefined}
                className={`${visibilityClass} relative min-h-[44px] items-center whitespace-nowrap rounded-md px-3 py-1.5 transition-[color,border-color,transform] duration-200 ease-out active:scale-[0.97] sm:min-h-[36px] ${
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
      </div>
    </header>
  );
}
