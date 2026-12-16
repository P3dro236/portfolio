import { useMagneticButton } from '../hooks/useInteractiveEffects';

export function HeroSection() {
  const primaryMagnetic = useMagneticButton<HTMLAnchorElement>(3);

  return (
    <section
      id="inicio"
      aria-label="Apresentação de Pedro Henrique Gonçalves"
      className="scroll-mt-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
    >
      <div className="mx-auto flex min-h-[84vh] max-w-[1320px] flex-col justify-between px-4 pt-14 pb-12 sm:px-8 sm:pt-20 sm:pb-16">
        {/* Top Monospace Index Row */}
        <div className="editorial-enter flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
          <span>01 / 07 · Pedro Henrique Gonçalves</span>
          <span className="tabular-nums">Uberaba, MG · Front-end Júnior</span>
        </div>

        {/* Main Asymmetric 12-Column Grid */}
        <div className="my-12 grid grid-cols-1 items-end gap-12 lg:my-16 lg:grid-cols-12 lg:gap-10">
          {/* Primary Focus: Left-aligned editorial typography */}
          <div className="lg:col-span-8">
            <h1 className="font-display editorial-enter text-[clamp(2.65rem,6.1vw,5.25rem)] leading-[1.02] font-light tracking-[-0.025em] text-[var(--text-primary)]">
              Interfaces web com precisão técnica e calma estrutural.
            </h1>

            <p className="editorial-enter-delay-1 mt-7 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Crio sites, sistemas web e ferramentas práticas para facilitar o dia a dia de pessoas e
              empresas — da página de apresentação ao aplicativo de trabalho. Estudante de Análise e
              Desenvolvimento de Sistemas na Uniube (2º sem.) e Jovem Aprendiz em Suporte de TI,
              trabalho com JavaScript (ES6+), React, Tailwind CSS, Node.js e PostgreSQL — sustentados
              por testes reais e fluxos documentados.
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
                Explorar projetos
              </a>
              <a
                href="#demo-stage"
                className="inline-flex min-h-[46px] items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-[border-color,transform] duration-200 ease-out hover:border-[var(--accent)] active:scale-[0.97]"
              >
                Ver simulação de IA
              </a>
            </div>

            <nav
              aria-label="Atalhos diretos de contato e perfis"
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
                Contato / E-mail
              </a>
            </nav>
          </div>

          {/* Detail Grande em Lugar Pequeno: Monumental 01 + hairline architectural axis + real mono specs */}
          <aside
            aria-label="Resumo técnico do perfil"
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
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Objetivo
                </dt>
                <dd className="text-right text-[var(--text-primary)]">
                  Front-end Jr · Estágio
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Formação
                </dt>
                <dd className="text-right text-[var(--text-primary)]">ADS · Uniube (2º sem.)</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Atuação
                </dt>
                <dd className="text-right text-[var(--text-primary)]">Help Desk · Uniube</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Idiomas
                </dt>
                <dd className="text-right text-[var(--text-primary)]">PT Nativo · EN C1</dd>
              </div>
            </dl>
          </aside>
        </div>

        {/* Quiet Scroll Anchor */}
        <div className="editorial-enter-delay-2 flex items-center justify-end border-t border-[var(--border-hairline)] pt-4 font-mono text-[11px] text-[var(--text-muted)]">
          <a
            href="#sobre"
            className="inline-flex min-h-[44px] items-center gap-2 text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
          >
            <span>02 · Sobre Mim</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
