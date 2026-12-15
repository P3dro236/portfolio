import { useRef, useState } from 'react';
import { useScrollReveal } from '../hooks/useInteractiveEffects';
import {
  MAGNETIC_RING_CIRCUMFERENCE,
  MAGNETIC_RING_RADIUS,
  useMagneticDwell,
} from '../hooks/useMagneticDwell';
import { ProjectFullscreenModal } from './ProjectFullscreenModal';
import type { RealProject } from './ProjectFullscreenModal';

const REAL_PROJECTS: RealProject[] = [
  {
    id: 'paulam',
    index: '01',
    title: 'PaulaM_Portifolio',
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
  {
    id: 'tonebase',
    index: '02',
    title: 'MG Control / Tonebase',
    subtitle: 'Plataforma web e desktop para a pedaleira NUX MG-300',
    status: 'Em produção desde 12/2026 · Sem usuários ativos',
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
      'Em produção pública desde 12/2026 (ainda sem usuários ativos) com painel administrativo restrito separado da área pública.',
    liveUrl: 'https://tonebase.tech/pt/',
    embedUrl: 'https://tonebase.tech/pt/',
    previewType: 'iframe',
    posterUrl: '/previews/tonebase-poster.png',
  },
  {
    id: 'chatbot-tarefas',
    index: '03',
    title: 'ChatBot-Tarefas',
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
      environment: 'Execução local (Node.js ESM + PostgreSQL + WhatsApp)',
      expectedAssets: 'public/previews/chatbot-tarefas.mp4 + chatbot-tarefas-poster.webp',
      instructions:
        'Slot pronto em 16:9 aguardando gravação real do fluxo local: mensagem no WhatsApp criando/consultando tarefa e resposta da API/PostgreSQL.',
    },
  },
  {
    id: 'bloco-de-notas-vivo',
    index: '04',
    title: 'blocoDeNotasVivo',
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
    previewType: 'media',
    mediaSlot: {
      environment: 'Desktop Windows (Electron)',
      expectedAssets: 'public/previews/bloco-de-notas-vivo.mp4 + bloco-de-notas-vivo-poster.webp',
      instructions:
        'Slot pronto em 16:9 aguardando gravação real do aplicativo validando CPF, CEP (ViaCEP), IMEI, ICCID e EID.',
      privacyNote:
        'Restrição obrigatória: usar somente dados 100% fictícios na gravação, sem dados reais de clientes e sem exibir telas internas do SAP.',
    },
  },
];

export function ProjectsSection() {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalProject, setModalProject] = useState<RealProject | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);
  const [dwellHint, setDwellHint] = useState<string | null>(null);

  const previewStageRef = useRef<HTMLDivElement | null>(null);
  const openButtonRef = useRef<HTMLButtonElement | null>(null);

  const {
    arenaRef,
    cursorElRef,
    ringCircleRef,
    latchedIndex,
    dwellProgress,
    isMagneticEnabled,
    registerCard,
    handleArenaPointerMove,
    handleArenaPointerLeave,
    recordPointerType,
    shouldIgnoreMouseClick,
  } = useMagneticDwell({
    activeIndex,
    onActivate: (idx) => {
      setActiveIndex(idx);
      setDwellHint(null);
    },
  });

  const current = REAL_PROJECTS[activeIndex];

  const handleOpenFullscreen = () => {
    setOriginRect(previewStageRef.current?.getBoundingClientRect() ?? null);
    setModalProject(current);
  };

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
              04 / 07 · Projetos Reais
            </p>
            <h2 className="font-display mt-3 text-3xl leading-[1.08] font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
              Sistemas publicados, locais e desktop em uso real.
            </h2>
          </div>
          <span className="tabular-nums font-mono text-xs text-[var(--text-muted)]">
            {String(activeIndex + 1).padStart(2, '0')} / {String(REAL_PROJECTS.length).padStart(2, '0')}
          </span>
        </div>

        {/* Magnetic Dwell Project Selector Strip (0.4s center-latch + 36px breakaway resistance) */}
        <div
          ref={arenaRef}
          onPointerMove={handleArenaPointerMove}
          onPointerLeave={handleArenaPointerLeave}
          className="relative mb-6 overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-recessed)] p-2"
        >
          {isMagneticEnabled && (
            <div
              ref={cursorElRef}
              aria-hidden="true"
              style={{ opacity: 0, transition: 'opacity 180ms ease' }}
              className="pointer-events-none absolute top-0 left-0 z-30 hidden h-11 w-11 items-center justify-center sm:flex"
            >
              <svg viewBox="0 0 44 44" className="h-11 w-11 -rotate-90">
                <circle
                  cx="22"
                  cy="22"
                  r={MAGNETIC_RING_RADIUS}
                  fill="none"
                  stroke="rgba(134, 168, 137, 0.28)"
                  strokeWidth="1.25"
                />
                <circle
                  ref={ringCircleRef}
                  cx="22"
                  cy="22"
                  r={MAGNETIC_RING_RADIUS}
                  fill="none"
                  stroke="#86a889"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={MAGNETIC_RING_CIRCUMFERENCE}
                  strokeDashoffset={MAGNETIC_RING_CIRCUMFERENCE}
                />
              </svg>
              <span className="absolute h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            </div>
          )}

          <div
            role="group"
            aria-label="Selecionar projeto"
            className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
          >
            {REAL_PROJECTS.map((project, idx) => {
              const selected = idx === activeIndex;
              const isLatched = latchedIndex === idx;
              return (
                <button
                  key={project.id}
                  ref={registerCard(idx)}
                  type="button"
                  aria-pressed={selected}
                  onPointerDown={(event) => recordPointerType(event.pointerType)}
                  onClick={(event) => {
                    if (shouldIgnoreMouseClick(event.detail)) {
                      setDwellHint(
                        `Sem clique — mantenha o cursor 0.4s em "${project.title}" para abrir.`,
                      );
                      return;
                    }
                    setActiveIndex(idx);
                    setDwellHint(null);
                  }}
                  className={`relative min-h-[76px] cursor-pointer overflow-hidden rounded-sm border px-4 py-3.5 text-left transition-[border-color,background-color] duration-200 ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      : isLatched
                        ? 'border-[var(--border-strong)] bg-[var(--bg-surface)]/80 text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/50'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left bg-[var(--accent)]"
                    style={{
                      transform: `scaleX(${selected ? 1 : isLatched ? dwellProgress : 0})`,
                      transition: isLatched ? 'none' : 'transform 200ms ease-out',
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
                      <span className="text-sm font-semibold">{project.title}</span>
                    </span>
                    <span className="hidden font-mono text-[10px] text-[var(--text-muted)] sm:inline">
                      {selected
                        ? 'Ativo'
                        : isLatched && dwellProgress > 0
                          ? `${(dwellProgress * 0.4).toFixed(1)}s`
                          : isMagneticEnabled
                            ? '0.4s'
                            : ''}
                    </span>
                  </div>
                  <p className="mt-1 truncate font-mono text-[10px] text-[var(--text-muted)]">
                    {project.status}
                  </p>
                </button>
              );
            })}
          </div>

          <div
            role="status"
            aria-live="polite"
            className="mt-2 flex items-center justify-between px-2 font-mono text-[10px] text-[var(--text-muted)]"
          >
            <span>
              {dwellHint ??
                (isMagneticEnabled
                  ? 'Pouse o cursor 0.4s sobre um projeto para abrir o resumo (teclado e toque continuam ativos).'
                  : 'Toque ou use o teclado para alternar entre os projetos.')}
            </span>
          </div>
        </div>

        {/* Full-Width Real Preview Stage + Technical Dossier */}
        <article
          key={current.id}
          className="project-preview-crossfade border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
        >
          {/* Minimal Preview Chrome Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-3 font-mono text-[11px]">
              <span className="text-[var(--accent)]">{current.index}</span>
              <span className="truncate text-[var(--text-secondary)]">
                {current.embedUrl ?? current.mediaSlot?.environment}
              </span>
            </div>

            <button
              ref={openButtonRef}
              type="button"
              data-testid="project-fullscreen-trigger"
              onClick={handleOpenFullscreen}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0e0f0e] transition-opacity hover:opacity-90"
            >
              <span>{current.previewType === 'iframe' ? 'Ver em tela cheia' : 'Ver detalhes / mídia'}</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>

          {/* 16:9 Real Preview Frame (Lightweight lazy poster or honest local media slot) */}
          <div
            ref={previewStageRef}
            data-testid="project-preview-stage"
            className="relative aspect-video w-full overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)]"
          >
            {current.previewType === 'iframe' && current.posterUrl ? (
              <div className="group relative h-full w-full">
                <img
                  src={current.posterUrl}
                  alt={`Captura real da página pública de ${current.title}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-[var(--border-hairline)] bg-[#0e0f0e]/85 px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                  <span>Poster estático leve · Clique em &quot;Ver em tela cheia&quot; para operar ao vivo</span>
                  <span className="hidden text-[var(--accent)] sm:inline">{current.status}</span>
                </div>
              </div>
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
              <div
                data-testid="project-media-slot"
                className="flex h-full w-full flex-col justify-between p-6 sm:p-10"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                  <span className="uppercase tracking-wider text-[var(--accent)]">
                    Slot 16:9 pronto · Mídia local / desktop
                  </span>
                  <span>{current.status}</span>
                </div>

                <div className="my-auto max-w-2xl">
                  <h3 className="font-display text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
                    {current.title} — mídia real pendente de gravação
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {current.mediaSlot?.instructions}
                  </p>
                  {current.mediaSlot?.privacyNote && (
                    <p className="mt-3 border-l-2 border-[var(--accent-warn)] pl-3 text-xs text-[var(--text-primary)]">
                      {current.mediaSlot.privacyNote}
                    </p>
                  )}
                </div>

                <div className="font-mono text-[11px] text-[var(--text-muted)]">
                  Slot reservado: {current.mediaSlot?.expectedAssets}
                </div>
              </div>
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
                {current.repoUrl && (
                  <a
                    href={current.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  >
                    Ver repositório
                  </a>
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
        onClose={() => setModalProject(null)}
      />
    </section>
  );
}
