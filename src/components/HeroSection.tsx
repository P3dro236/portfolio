import { useMagneticButton } from '../hooks/useInteractiveEffects';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';

const HERO_COPY: Record<
  Locale,
  {
    sectionAria: string;
    locationRole: string;
    headline: string;
    intro: string;
    exploreProjects: string;
    seeDemo: string;
    shortcutsAria: string;
    contactLink: string;
    summaryAria: string;
    specs: { label: string; value: string }[];
    nextSection: string;
  }
> = {
  pt: {
    sectionAria: 'Minha apresentação — Pedro Henrique Gonçalves',
    locationRole: 'Uberaba, MG · Front-end Júnior',
    headline: 'Desenvolvedor front-end júnior. Construo interfaces com React.',
    intro:
      'Estudo Análise e Desenvolvimento de Sistemas na Uniube (2º semestre) e sou Jovem Aprendiz em Suporte de TI. Nos projetos, uso React, Tailwind, Node.js e PostgreSQL.',
    exploreProjects: 'Explorar projetos',
    seeDemo: 'Ver a demonstração',
    shortcutsAria: 'Atalhos diretos de contato e perfis',
    contactLink: 'Contato / E-mail',
    summaryAria: 'Resumo técnico do perfil',
    specs: [
      { label: 'Objetivo', value: 'Front-end Jr · Estágio' },
      { label: 'Formação', value: 'ADS · Uniube (2º sem.)' },
      { label: 'Atuação', value: 'Help Desk · Uniube' },
      { label: 'Idiomas', value: 'PT Nativo · EN C1' },
    ],
    nextSection: '02 · Sobre Mim',
  },
  en: {
    sectionAria: 'Introduction — Pedro Henrique Gonçalves',
    locationRole: 'Uberaba, Brazil · Junior Front-end',
    headline: 'Junior front-end developer. I build interfaces with React.',
    intro:
      'I study Systems Analysis and Development at Uniube (2nd semester) and work as an IT Support Apprentice. Across my projects, I use React, Tailwind CSS, Node.js, and PostgreSQL.',
    exploreProjects: 'Explore projects',
    seeDemo: 'See the demo',
    shortcutsAria: 'Direct contact and profile links',
    contactLink: 'Contact / Email',
    summaryAria: 'Technical profile summary',
    specs: [
      { label: 'Target', value: 'Junior Front-end · Intern' },
      { label: 'Education', value: 'Systems Analysis · Uniube' },
      { label: 'Current role', value: 'IT Help Desk · Uniube' },
      { label: 'Languages', value: 'PT Native · EN C1' },
    ],
    nextSection: '02 · About Me',
  },
};

export function HeroSection() {
  const { locale } = useLocale();
  const copy = HERO_COPY[locale];
  const primaryMagnetic = useMagneticButton<HTMLAnchorElement>(3);

  return (
    <section
      id="inicio"
      aria-label={copy.sectionAria}
      className="scroll-mt-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
    >
      <div className="mx-auto flex min-h-[84vh] max-w-[1320px] flex-col justify-between px-4 pt-14 pb-12 sm:px-8 sm:pt-20 sm:pb-16">
        {/* Top Monospace Index Row */}
        <div className="editorial-enter flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
          <span>01 / 07 · Pedro Henrique Gonçalves</span>
          <span className="tabular-nums">{copy.locationRole}</span>
        </div>

        {/* Main Asymmetric 12-Column Grid */}
        <div className="my-12 grid grid-cols-1 items-end gap-12 lg:my-16 lg:grid-cols-12 lg:gap-10">
          {/* Primary Focus: Left-aligned editorial typography */}
          <div className="lg:col-span-8">
            <h1 className="font-display editorial-enter text-[clamp(2.65rem,6.1vw,5.25rem)] leading-[1.02] font-light tracking-[-0.025em] text-[var(--text-primary)]">
              {copy.headline}
            </h1>

            <p className="editorial-enter-delay-1 mt-7 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {copy.intro}
            </p>

            <div className="editorial-enter-delay-2 mt-9 flex flex-wrap items-center gap-3">
              <a
                ref={primaryMagnetic.ref}
                onPointerEnter={primaryMagnetic.handlePointerEnter}
                onPointerMove={primaryMagnetic.handlePointerMove}
                onPointerLeave={primaryMagnetic.handlePointerLeave}
                href="#projetos"
                className="inline-flex min-h-[46px] items-center rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[#0e0f0e] transition-[transform,opacity] duration-200 ease-out hover:opacity-90 active:scale-[0.97]"
              >
                {copy.exploreProjects}
              </a>
              <a
                href="#demo-stage"
                className="inline-flex min-h-[46px] items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-[border-color,transform] duration-200 ease-out hover:border-[var(--accent)] active:scale-[0.97]"
              >
                {copy.seeDemo}
              </a>
            </div>

            <nav
              aria-label={copy.shortcutsAria}
              className="editorial-enter-delay-2 mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-[var(--text-secondary)]"
            >
              <a
                href="https://github.com/P3dro236"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
              >
                GitHub (@P3dro236)
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href="https://linkedin.com/in/pedrogoncalves-dev"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
              >
                LinkedIn
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href="#contato"
                className="inline-flex min-h-[44px] items-center gap-1.5 underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
              >
                {copy.contactLink}
              </a>
            </nav>
          </div>

          {/* Detail Grande em Lugar Pequeno: Monumental 01 + hairline architectural axis + real mono specs */}
          <aside
            aria-label={copy.summaryAria}
            className="editorial-enter-delay-2 border-t border-[var(--border-hairline)] pt-6 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
          >
            <div className="flex items-start justify-between gap-4">
              <span
                aria-hidden="true"
                className="font-display tabular-nums text-[4.5rem] leading-none font-light tracking-[-0.04em] text-[var(--text-primary)]/18 select-none sm:text-[5.5rem]"
              >
                01
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 88 88"
                className="h-14 w-14 shrink-0 text-[var(--accent)]/60"
                fill="none"
              >
                <line x1="44" y1="4" x2="44" y2="84" stroke="currentColor" strokeWidth="1" />
                <line x1="4" y1="44" x2="84" y2="44" stroke="currentColor" strokeWidth="1" />
                <circle cx="44" cy="44" r="18" stroke="currentColor" strokeWidth="1" />
                <circle cx="44" cy="44" r="2.5" fill="currentColor" />
              </svg>
            </div>

            <dl className="mt-6 space-y-3 border-t border-[var(--border-hairline)] pt-5 font-mono text-xs">
              {copy.specs.map((spec) => (
                <div key={spec.label} className="flex items-baseline justify-between gap-3">
                  <dt className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    {spec.label}
                  </dt>
                  <dd className="text-right text-[var(--text-primary)]">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        {/* Quiet Scroll Anchor */}
        <div className="editorial-enter-delay-2 flex items-center justify-end border-t border-[var(--border-hairline)] pt-4 font-mono text-[11px] text-[var(--text-muted)]">
          <a
            href="#sobre"
            className="inline-flex min-h-[44px] items-center gap-2 text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
          >
            <span>{copy.nextSection}</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
