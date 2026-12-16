import { useCallback, useEffect, useRef, useState } from 'react';
import { useScrollReveal } from '../hooks/useInteractiveEffects';
import {
  MAGNETIC_RING_CIRCUMFERENCE,
  MAGNETIC_RING_RADIUS,
  useMagneticDwell,
} from '../hooks/useMagneticDwell';
import {
  MOBILE_COMPACT_BAR_QUERY,
  alignContentBelowStickyBar,
  isMobileCompactBar,
  scrollChipIntoView,
} from '../utils/viewport';
import { ProjectArchitectureOverview, ProjectFullscreenModal } from './ProjectFullscreenModal';
import type { RealProject } from './ProjectFullscreenModal';

const REAL_PROJECTS: RealProject[] = [
  {
    id: 'tonebase',
    index: '01',
    title: 'Tonebase (MG Control)',
    subtitle: 'Plataforma web e desktop para a pedaleira NUX MG-300',
    status: 'No ar desde 12/2026',
    built:
      'Plataforma para controle e gerenciamento da pedaleira NUX MG-300, estruturada em monorepo com fluxo de staging e produção.',
    problem:
      'Oferecer interface web/desktop organizada para operar patches e administração segura em servidor próprio.',
    contribution:
      'Concepção, organização do monorepo, testes no hardware físico, configuração de VPS Linux via SSH, segurança com TOTP, portal administrativo restrito e fluxo de deploy controlado.',
    technologies: ['Monorepo', 'VPS Linux / SSH', 'TOTP', 'Hardware MIDI', 'IA Agêntica'],
    challenges:
      'Integrar testes no hardware físico com pipeline de staging/produção e controle de aprovação.',
    results:
      'No ar desde 12/2026, com painel administrativo restrito, separado da área pública.',
    liveUrl: 'https://tonebase.tech/pt/',
    embedUrl: 'https://tonebase.tech/pt/',
    previewType: 'iframe',
    posterUrl: '/previews/tonebase-poster.png',
  },
  {
    id: 'paulam',
    index: '02',
    title: 'Portfólio Paula Miotto',
    subtitle: 'Portfólio editorial responsivo para cliente real de moda',
    status: 'Em produção · Vercel',
    built:
      'Website editorial desenvolvido para Paula Miotto com foco em apresentação visual limpa e navegação responsiva.',
    problem:
      'Apresentar trabalhos de moda com identidade editorial fiel sem comprometer desempenho nem acessibilidade em dispositivos móveis.',
    contribution:
      'Desenvolvimento completo em React 19, Vite e Tailwind CSS v4, com componentes reutilizáveis, focus trap e respeito a prefers-reduced-motion.',
    technologies: ['React 19', 'Vite', 'Tailwind CSS v4', 'Acessibilidade', 'E2E (CDP)'],
    challenges:
      'Garantir qualidade consistente em múltiplos viewports e interações de teclado sem regressões visuais.',
    results:
      'Publicado na Vercel em uso ativo pela cliente e validado com 138 testes E2E via Chrome DevTools.',
    liveUrl: 'https://paulamiotto.vercel.app',
    embedUrl: 'https://paulamiotto.vercel.app/',
    repoUrl: 'https://github.com/P3dro236/PaulaM_Portifolio',
    previewType: 'iframe',
    posterUrl: '/previews/paulam-poster.png',
  },
  // Privacidade (blocoDeNotasVivo): gravar somente com dados 100% fictícios, sem dados de clientes e sem telas do SAP.
  {
    id: 'bloco-de-notas-vivo',
    index: '03',
    title: 'Bloco de Notas Vivo',
    subtitle: 'Aplicativo desktop de validação pré-SAP criado na operação',
    status: 'App desktop Electron · ~5 colegas',
    built:
      'Aplicativo desktop em Electron para validar dados cadastrais e de aparelhos antes do lançamento no SAP.',
    problem:
      'Reduzir erros manuais ao conferir CPF, CEP, IMEI, ICCID e EID durante atendimentos presenciais na loja.',
    contribution:
      'Idealização e implementação completa usando Electron, JavaScript, HTML5, CSS3, Bootstrap 5, jQuery e integração com a API ViaCEP.',
    technologies: ['Electron', 'JavaScript', 'HTML5 / CSS3', 'Bootstrap 5', 'jQuery', 'ViaCEP'],
    challenges:
      'Criar um fluxo ágil para uso contínuo em atendimento real sem depender de infraestrutura externa complexa.',
    results:
      'Adotado por cerca de 5 colegas de equipe na Vivo (CenterCell) e mantido em uso mesmo após minha saída.',
    previewType: 'desktop-app',
    embedUrl: '/apps/bloco-de-notas-vivo/index.html',
    posterUrl: '/previews/bloco-de-notas-vivo-poster.png',
    desktopAppMeta: {
      windowTitle: 'Bloco de Notas Vivo',
      version: 'v1.4.1 · Electron Desktop',
      iconUrl: '/apps/bloco-de-notas-vivo/icons/blocoDeNotasVivoIcon.ico',
      tips: [
        'As máscaras (CPF, CEP, número, IMEI 15, ICCID 20, EID 32) validam em tempo real com destaque verde.',
        'Clique no rótulo de qualquer campo (ex.: GED) e digite ACEITE para gerar o resumo com consulta ViaCEP.',
        'Use o botão verde de cópia para copiar CPF, CEP, telefone ou data já sem pontuação.',
        'Exporte a aba atual ou todas as abas de atendimento em arquivo .txt pronto para registro.',
      ],
      disclaimer:
        'Demonstração pública com dados 100% fictícios. Nenhuma informação real de clientes ou sistemas internos é utilizada.',
    },
  },
  {
    id: 'chatbot-tarefas',
    index: '04',
    title: 'Chatbot de Tarefas',
    subtitle: 'Chatbot WhatsApp e API REST para organização acadêmica',
    status: 'Ambiente local · Sem deploy',
    built:
      'Aplicação individual combinando chatbot para WhatsApp e API REST para gestão de tarefas universitárias.',
    problem:
      'Registrar e consultar tarefas da faculdade diretamente pelo WhatsApp com persistência confiável.',
    contribution:
      'Integração do WhatsApp com Google Gemini API (Structured Outputs e fallback de modelos) e persistência em PostgreSQL.',
    technologies: ['Node.js (ESM)', 'Express v5', 'PostgreSQL', 'Zod', 'Gemini API', 'WhatsApp'],
    challenges:
      'Garantir confiabilidade nas respostas do modelo e integridade transacional no banco relacional.',
    results:
      'Queries parametrizadas, transações, restrições NOT NULL e 5 suítes automatizadas em node --test (uso exclusivamente local).',
    repoUrl: 'https://github.com/P3dro236/ChatBot-Tarefas',
    previewType: 'media',
    mediaSlot: {
      eyebrow: 'Arquitetura & Fluxo Local · WhatsApp + PostgreSQL',
      heading: 'Como o Chatbot de Tarefas funciona no WhatsApp',
      environment: 'Execução local (Node.js ESM + Express v5 + PostgreSQL + WhatsApp)',
      instructions:
        'Você envia uma mensagem comum no WhatsApp, a Gemini API estrutura o pedido com Zod e o sistema salva ou consulta suas tarefas da faculdade em PostgreSQL.',
      steps: [
        {
          step: '01',
          title: 'Mensagem no WhatsApp',
          detail: 'Envie o que precisa lembrar ou pergunte quais tarefas estão pendentes.',
        },
        {
          step: '02',
          title: 'Organização automática',
          detail: 'A Gemini API (Structured Outputs) transforma o texto em tarefa com data e contexto.',
        },
        {
          step: '03',
          title: 'Registro seguro',
          detail: 'Express v5 + Zod validam os dados antes de persistir no PostgreSQL com transações.',
        },
      ],
    },
  },
];

export function ProjectsSection() {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isCompactBar, setIsCompactBar] = useState(isMobileCompactBar);
  const [modalProject, setModalProject] = useState<RealProject | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);

  const previewStageRef = useRef<HTMLDivElement | null>(null);
  const articleRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openButtonRef = useRef<HTMLButtonElement | null>(null);

  const {
    arenaRef,
    cursorElRef,
    ringCircleRef,
    innerBloomRef,
    tetherLineRef,
    latchedIndex,
    dwellProgress,
    committedIndex,
    commitRipple,
    soundEnabled,
    isMagneticEnabled,
    registerCard,
    handleArenaPointerMove,
    handleArenaPointerLeave,
    toggleSound,
  } = useMagneticDwell({
    activeIndex,
    onActivate: (idx) => {
      setActiveIndex(idx);
    },
  });

  const current = REAL_PROJECTS[activeIndex];
  const showMagnetic = isMagneticEnabled && !isCompactBar;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(MOBILE_COMPACT_BAR_QUERY);
    const handleChange = (event: MediaQueryListEvent) => setIsCompactBar(event.matches);
    mq.addEventListener?.('change', handleChange);
    return () => mq.removeEventListener?.('change', handleChange);
  }, []);

  useEffect(() => {
    scrollChipIntoView(trackRef.current, chipRefs.current[activeIndex] ?? null);
  }, [activeIndex]);

  const selectProject = (idx: number) => {
    setActiveIndex(idx);
    alignContentBelowStickyBar(arenaRef.current, articleRef.current);
  };
  const hasVisualStage = Boolean(
    ((current.previewType === 'iframe' || current.previewType === 'desktop-app') &&
      current.posterUrl) ||
      current.videoUrl,
  );

  const handleOpenFullscreen = () => {
    setOriginRect(previewStageRef.current?.getBoundingClientRect() ?? null);
    setModalProject(current);
  };

  const handleCloseModal = useCallback(() => {
    setModalProject(null);
  }, []);

  return (
    <section
      id="projetos"
      ref={ref}
      aria-label="Projetos desenvolvidos"
      className={`reveal-section scroll-mt-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-28">
        {/* Top Editorial Header */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              04 / 07 · Projetos
            </p>
            <h2 className="font-display mt-3 text-3xl leading-[1.08] font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
              Projetos que eu construí.
            </h2>
          </div>
          <span className="tabular-nums font-mono text-xs text-[var(--text-muted)]">
            {String(activeIndex + 1).padStart(2, '0')} / {String(REAL_PROJECTS.length).padStart(2, '0')}
          </span>
        </div>

        {/* Tactile Magnetic Dwell Selector (sticky horizontal chip strip on mobile) */}
        <div
          ref={arenaRef}
          data-testid="projetos-sticky-bar"
          onPointerMove={showMagnetic ? handleArenaPointerMove : undefined}
          onPointerLeave={showMagnetic ? handleArenaPointerLeave : undefined}
          className="mobile-sticky-bar relative mb-6 sm:overflow-hidden sm:border sm:border-[var(--border-hairline)] sm:bg-[var(--bg-recessed)] sm:p-2.5"
        >
          {/* SVG Elastic Tension Tether Layer (visible when tugging against magnetic latch) */}
          {showMagnetic && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full sm:block"
            >
              <line
                ref={tetherLineRef}
                x1="0"
                y1="0"
                x2="0"
                y2="0"
                stroke="var(--accent)"
                strokeWidth="1.25"
                strokeDasharray="3 3"
                strokeLinecap="round"
                style={{ opacity: 0, transition: 'opacity 100ms ease' }}
              />
            </svg>
          )}

          {/* Expanding Ripple Ring on 0.4s Commit */}
          {showMagnetic && commitRipple && (
            <span
              key={commitRipple.id}
              aria-hidden="true"
              style={{ left: `${commitRipple.x}px`, top: `${commitRipple.y}px` }}
              className="magnetic-commit-ripple pointer-events-none absolute z-20 hidden h-12 w-12 rounded-full border border-[var(--accent)] sm:block"
            />
          )}

          {/* Spring-driven Magnetic Reticle + 0.4s Dwell Ring */}
          {showMagnetic && (
            <div
              ref={cursorElRef}
              aria-hidden="true"
              style={{ opacity: 0, transition: 'opacity 180ms ease' }}
              className="pointer-events-none absolute top-0 left-0 z-30 hidden h-12 w-12 items-center justify-center sm:flex"
            >
              <span
                ref={innerBloomRef}
                style={{ opacity: 0, transform: 'scale(0.45)' }}
                className="absolute h-9 w-9 rounded-full bg-[var(--accent)]"
              />
              <svg viewBox="0 0 44 44" className="h-12 w-12 -rotate-90">
                <circle
                  cx="22"
                  cy="22"
                  r={MAGNETIC_RING_RADIUS}
                  fill="none"
                  stroke="rgba(217, 107, 67, 0.28)"
                  strokeWidth="1.25"
                />
                <circle
                  ref={ringCircleRef}
                  cx="22"
                  cy="22"
                  r={MAGNETIC_RING_RADIUS}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeDasharray={MAGNETIC_RING_CIRCUMFERENCE}
                  strokeDashoffset={MAGNETIC_RING_CIRCUMFERENCE}
                />
              </svg>
              <span className="absolute h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            </div>
          )}

          <div
            ref={trackRef}
            role="group"
            aria-label="Selecionar projeto"
            className="mobile-sticky-track no-scrollbar grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {REAL_PROJECTS.map((project, idx) => {
              const selected = idx === activeIndex;
              const isLatched = latchedIndex === idx;
              const isCommitted = committedIndex === idx;
              const bracketTone = selected
                ? 'border-[var(--accent)] opacity-100'
                : isLatched
                  ? 'border-[var(--accent)]/80 opacity-90'
                  : 'border-[var(--border-strong)] opacity-0';
              const cardCallback = registerCard(idx);

              return (
                <button
                  key={project.id}
                  ref={(el) => {
                    chipRefs.current[idx] = el;
                    cardCallback(el);
                  }}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => selectProject(idx)}
                  onKeyDown={(event) => {
                    let nextIdx: number | null = null;
                    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % REAL_PROJECTS.length;
                    else if (event.key === 'ArrowLeft')
                      nextIdx = (idx - 1 + REAL_PROJECTS.length) % REAL_PROJECTS.length;
                    else if (event.key === 'Home') nextIdx = 0;
                    else if (event.key === 'End') nextIdx = REAL_PROJECTS.length - 1;

                    if (nextIdx !== null) {
                      event.preventDefault();
                      selectProject(nextIdx);
                      chipRefs.current[nextIdx]?.focus({ preventScroll: true });
                    }
                  }}
                  className={`mobile-sticky-chip relative min-h-[84px] cursor-pointer overflow-hidden rounded-sm border px-4 py-3.5 text-left transition-[border-color,background-color] duration-200 ${
                    isCommitted ? 'magnetic-card-commit' : ''
                  } ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      : isLatched
                        ? 'border-[var(--accent)]/55 bg-[var(--bg-surface)]/85 text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/50'
                  }`}
                >
                  {/* Technical 6px Corner Detent Brackets that tighten on latch/select */}
                  <span
                    aria-hidden="true"
                    className={`mobile-only-hide pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 border-t border-l transition-[opacity,border-color] duration-200 ${bracketTone}`}
                  />
                  <span
                    aria-hidden="true"
                    className={`mobile-only-hide pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 border-t border-r transition-[opacity,border-color] duration-200 ${bracketTone}`}
                  />
                  <span
                    aria-hidden="true"
                    className={`mobile-only-hide pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 border-b border-l transition-[opacity,border-color] duration-200 ${bracketTone}`}
                  />
                  <span
                    aria-hidden="true"
                    className={`mobile-only-hide pointer-events-none absolute right-1.5 bottom-1.5 h-2 w-2 border-r border-b transition-[opacity,border-color] duration-200 ${bracketTone}`}
                  />

                  {/* Top Hairline 0.4s Charge Rail */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left bg-[var(--accent)]"
                    style={{
                      transform: `scaleX(${selected ? 1 : isLatched ? dwellProgress : 0})`,
                      transition: isLatched ? 'none' : 'transform 220ms var(--ease-editorial)',
                    }}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-baseline gap-2">
                      <span
                        className={`tabular-nums font-mono text-[11px] ${
                          selected || isLatched ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {project.index}
                      </span>
                      <span className="text-xs font-semibold sm:text-sm">{project.title}</span>
                    </span>
                    <span
                      className={`mobile-only-hide hidden font-mono text-[10px] sm:inline ${
                        selected
                          ? 'text-[var(--accent)]'
                          : isLatched
                            ? 'text-[var(--text-primary)]'
                            : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {selected
                        ? 'Ativo'
                        : isLatched && dwellProgress > 0
                          ? `${(dwellProgress * 0.4).toFixed(1)}s`
                          : isMagneticEnabled
                            ? '0.4s'
                            : ''}
                    </span>
                  </div>
                  <p className="mobile-only-hide mt-1.5 truncate font-mono text-[10px] text-[var(--text-muted)]">
                    {project.status}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mobile-only-hide mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1.5 font-mono text-[10px] text-[var(--text-muted)]">
            <span role="status" aria-live="polite">
              {isMagneticEnabled
                ? 'Clique em qualquer projeto ou pouse o cursor por 0.4s para alternar (teclado e toque também ativos).'
                : 'Toque ou use o teclado para alternar entre os projetos.'}
            </span>

            {isMagneticEnabled && (
              <button
                type="button"
                aria-pressed={soundEnabled}
                onClick={toggleSound}
                className={`inline-flex min-h-[28px] cursor-pointer items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[10px] transition-colors ${
                  soundEnabled
                    ? 'border-[var(--accent)]/60 bg-[var(--accent)]/12 text-[var(--accent)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    soundEnabled ? 'bg-[var(--accent)]' : 'bg-[var(--text-muted)]'
                  }`}
                />
                <span>Som: {soundEnabled ? 'ligado' : 'desligado'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Full-Width Real Preview Stage + Technical Dossier */}
        <article
          ref={articleRef}
          key={current.id}
          className="project-preview-crossfade border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
        >
          {/* Minimal Preview Chrome Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-3 font-mono text-[11px]">
              <span className="text-[var(--accent)]">{current.index}</span>
              <span className="truncate text-[var(--text-secondary)]">
                {current.previewType === 'desktop-app'
                  ? 'App desktop interativo · Electron (demo web)'
                  : (current.embedUrl ?? current.mediaSlot?.environment)}
              </span>
            </div>

            <button
              ref={openButtonRef}
              type="button"
              data-testid="project-fullscreen-trigger"
              onClick={handleOpenFullscreen}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0e0f0e] transition-[transform,opacity] duration-150 ease-out hover:opacity-90 active:scale-[0.98]"
            >
              <span>
                {current.previewType === 'desktop-app'
                  ? 'Abrir app interativo'
                  : current.previewType === 'iframe'
                    ? 'Ver em tela cheia'
                    : 'Ver detalhes'}
              </span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>

          {/* 16:9 Real Preview Frame (or fluid-height architecture showcase on mobile) */}
          <div
            ref={previewStageRef}
            data-testid="project-preview-stage"
            className={`relative w-full overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] ${
              hasVisualStage ? 'aspect-video' : 'min-h-[380px] lg:aspect-video'
            }`}
          >
            {(current.previewType === 'iframe' || current.previewType === 'desktop-app') &&
            current.posterUrl ? (
              <button
                type="button"
                onClick={handleOpenFullscreen}
                aria-label={
                  current.previewType === 'desktop-app'
                    ? `Abrir aplicativo interativo de ${current.title}`
                    : `Expandir preview interativo de ${current.title} em tela cheia`
                }
                className="group relative block h-full w-full cursor-zoom-in text-left"
              >
                <img
                  src={current.posterUrl}
                  alt={`Captura real da interface de ${current.title}`}
                  loading={activeIndex === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.012]"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-[var(--border-hairline)] bg-[#0e0f0e]/85 px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                  <span>
                    {current.previewType === 'desktop-app'
                      ? 'Clique no print ou em "Abrir app interativo" para testar ao vivo'
                      : 'Clique no print ou em "Ver em tela cheia" para expandir e usar ao vivo'}
                  </span>
                  <span className="hidden text-[var(--accent)] sm:inline">{current.status}</span>
                </span>
              </button>
            ) : current.videoUrl ? (
              <video
                controls
                playsInline
                preload="metadata"
                poster={current.posterUrl}
                src={current.videoUrl}
                className="h-full w-full object-cover"
              />
            ) : (
              <ProjectArchitectureOverview project={current} variant="stage" />
            )}
          </div>

          {/* Technical Case-Study Details */}
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-normal text-[var(--text-primary)] sm:text-4xl">
                  {current.title}
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{current.subtitle}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {current.liveUrl && (
                  <a
                    href={current.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
                  >
                    Abrir em nova aba
                  </a>
                )}
                {current.repoUrl ? (
                  <a
                    href={current.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  >
                    Ver repositório
                  </a>
                ) : (
                  <span className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-3.5 py-2 font-mono text-[11px] text-[var(--text-muted)]">
                    Código privado / uso interno
                  </span>
                )}
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-5 border-t border-[var(--border-hairline)] pt-6 text-xs leading-relaxed sm:grid-cols-2 lg:grid-cols-4 sm:text-sm">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  O que foi desenvolvido
                </dt>
                <dd className="mt-1.5 text-[var(--text-secondary)]">{current.built}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Problema resolvido
                </dt>
                <dd className="mt-1.5 text-[var(--text-secondary)]">{current.problem}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Contribuição e desafios
                </dt>
                <dd className="mt-1.5 text-[var(--text-secondary)]">
                  {current.contribution} {current.challenges}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Resultados reais
                </dt>
                <dd className="mt-1.5 text-[var(--text-secondary)]">{current.results}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[var(--border-hairline)] pt-4">
              {current.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </article>
      </div>

      <ProjectFullscreenModal
        key={modalProject?.id ?? 'closed'}
        project={modalProject}
        originRect={originRect}
        returnFocusRef={openButtonRef}
        onClose={handleCloseModal}
      />
    </section>
  );
}
