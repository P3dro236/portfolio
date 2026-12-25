import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';
import {
  alignContentBelowStickyBar,
  scrollChipIntoView,
} from '../utils/viewport';
import { ProjectArchitectureOverview, ProjectFullscreenModal } from './ProjectFullscreenModal';
import type { RealProject } from './ProjectFullscreenModal';

const PROJECTS_BY_LOCALE: Record<Locale, RealProject[]> = {
  pt: [
    {
      id: 'tonebase',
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
      title: 'Portfólio Paula Miotto',
      subtitle: 'Portfólio editorial responsivo para cliente real de moda',
      status: 'Em produção na Vercel',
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
      title: 'Bloco de Notas Vivo',
      subtitle: 'Aplicativo desktop de validação pré-SAP criado na operação',
      status: 'App desktop usado por cerca de 5 colegas',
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
      repoUrl: 'https://github.com/P3dro236/blocoDeNotasVivo',
      previewType: 'desktop-app',
      embedUrl: '/apps/bloco-de-notas-vivo/index.html?lang=pt',
      posterUrl: '/previews/bloco-de-notas-vivo-poster.png',
      desktopAppMeta: {
        windowTitle: 'Bloco de Notas Vivo',
        version: 'v1.4.1',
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
      title: 'Chatbot de Tarefas',
      subtitle: 'Chatbot WhatsApp e API REST para organização acadêmica',
      status: 'Roda localmente, com demo interativa',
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
      previewType: 'chatbot-demo',
      posterUrl: '/previews/chatbot-tarefas-poster.png',
    },
  ],
  en: [
    {
      id: 'tonebase',
      title: 'Tonebase (MG Control)',
      subtitle: 'Web and desktop platform for the NUX MG-300 guitar processor',
      status: 'Live since 12/2026',
      built:
        'Web and desktop platform to manage and control the NUX MG-300 guitar processor, structured as a monorepo with staging and production workflows.',
      problem:
        'Provide a clean web/desktop interface to manage patches alongside secure administration on a self-hosted server.',
      contribution:
        'Product conception, monorepo setup, physical hardware testing, Linux VPS setup over SSH, TOTP authentication, restricted admin portal, and controlled deployment flow.',
      technologies: ['Monorepo', 'Linux VPS / SSH', 'TOTP', 'MIDI Hardware', 'Agentic AI'],
      challenges:
        'Integrating physical hardware testing with a staging/production pipeline and controlled release approval.',
      results:
        'Live since 12/2026, with a restricted admin panel separated from the public area.',
      liveUrl: 'https://tonebase.tech/en/',
      embedUrl: 'https://tonebase.tech/en/',
      previewType: 'iframe',
      posterUrl: '/previews/tonebase-poster-en.png',
    },
    {
      id: 'paulam',
      title: 'Paula Miotto Portfolio',
      subtitle: 'Responsive editorial portfolio for a real fashion client (site in Portuguese)',
      status: 'In production on Vercel',
      built:
        'Editorial website built for fashion designer Paula Miotto, focused on clean visual presentation and responsive navigation.',
      problem:
        'Showcase fashion work with a faithful editorial identity without compromising mobile performance or accessibility.',
      contribution:
        'Full implementation in React 19, Vite, and Tailwind CSS v4, with reusable components, modal focus traps, and prefers-reduced-motion support.',
      technologies: ['React 19', 'Vite', 'Tailwind CSS v4', 'Accessibility', 'E2E (CDP)'],
      challenges:
        'Maintaining consistent quality across viewports and keyboard interactions without visual regressions.',
      results:
        'Deployed on Vercel in active client use and validated with 138 E2E tests via Chrome DevTools.',
      liveUrl: 'https://paulamiotto.vercel.app',
      embedUrl: 'https://paulamiotto.vercel.app/',
      repoUrl: 'https://github.com/P3dro236/PaulaM_Portifolio',
      previewType: 'iframe',
      posterUrl: '/previews/paulam-poster.png',
    },
    // Privacidade (blocoDeNotasVivo): gravar somente com dados 100% fictícios, sem dados de clientes e sem telas do SAP.
    {
      id: 'bloco-de-notas-vivo',
      title: 'Bloco de Notas Vivo',
      subtitle: 'Pre-SAP validation desktop app built for daily store operations',
      status: 'Desktop app used by around 5 coworkers',
      built:
        'Electron desktop application created to validate customer and device fields before submitting records to SAP.',
      problem:
        'Cut down manual typos when checking Brazilian tax IDs (CPF), ZIP codes, IMEI, ICCID, and EID during in-store customer service.',
      contribution:
        'Conceived and built end-to-end with Electron, JavaScript, HTML5, CSS3, Bootstrap 5, jQuery, and ViaCEP address lookup integration.',
      technologies: ['Electron', 'JavaScript', 'HTML5 / CSS3', 'Bootstrap 5', 'jQuery', 'ViaCEP'],
      challenges:
        'Delivering a fast workflow for continuous counter use without depending on heavy external infrastructure.',
      results:
        'Adopted by around 5 coworkers at Vivo (CenterCell) and kept in daily use even after I left the store.',
      repoUrl: 'https://github.com/P3dro236/blocoDeNotasVivo',
      previewType: 'desktop-app',
      embedUrl: '/apps/bloco-de-notas-vivo/index.html?lang=en',
      posterUrl: '/previews/bloco-de-notas-vivo-poster-en.png',
      desktopAppMeta: {
        windowTitle: 'Bloco de Notas Vivo',
        version: 'v1.4.1',
        iconUrl: '/apps/bloco-de-notas-vivo/icons/blocoDeNotasVivoIcon.ico',
        tips: [
          'Input masks (CPF, ZIP, phone, 15-digit IMEI, 20-digit ICCID, 32-digit EID) validate live with a green highlight.',
          'Click any field label (e.g. GED) and type ACCEPT to generate the summary script with automatic ViaCEP address lookup.',
          'Use the green copy button to copy tax ID, ZIP code, phone, or birth date already stripped of punctuation.',
          'Export the active tab or all service tabs into a ready-to-file .txt log.',
        ],
        disclaimer:
          'Public demo using 100% fictional data. No real customer records or internal SAP screens are included.',
      },
    },
    {
      id: 'chatbot-tarefas',
      title: 'Task Chatbot',
      subtitle: 'WhatsApp chatbot and REST API for university task tracking',
      status: 'Runs locally, with an interactive demo',
      built:
        'Solo application combining a WhatsApp chatbot and a REST API to record and query university assignments.',
      problem:
        'Capture and look up college assignments directly from WhatsApp with reliable database persistence.',
      contribution:
        'Integrated WhatsApp messaging with the Google Gemini API (Structured Outputs and model fallback) and PostgreSQL storage.',
      technologies: ['Node.js (ESM)', 'Express v5', 'PostgreSQL', 'Zod', 'Gemini API', 'WhatsApp'],
      challenges:
        'Ensuring consistent structured model responses alongside transactional integrity in the relational database.',
      results:
        'Parameterized queries, transactions, NOT NULL constraints, and 5 automated suites in node --test (local-only setup).',
      repoUrl: 'https://github.com/P3dro236/ChatBot-Tarefas',
      previewType: 'chatbot-demo',
      posterUrl: '/previews/chatbot-tarefas-poster-en.png',
    },
  ],
};

const PROJECTS_UI_COPY: Record<
  Locale,
  {
    sectionAria: string;
    heading: string;
    selectorAria: string;
    chromeDesktop: string;
    chromeChatbot: string;
    ctaDesktop: string;
    ctaChatbot: string;
    ctaIframe: string;
    ctaDetails: string;
    stageAriaDesktop: (title: string) => string;
    stageAriaChatbot: (title: string) => string;
    stageAriaIframe: (title: string) => string;
    posterAlt: (title: string) => string;
    overlayDesktop: string;
    overlayChatbot: string;
    overlayIframe: string;
    openNewTab: string;
    viewRepo: string;
    privateBadge: string;
    labelBuilt: string;
    labelProblem: string;
    labelContribution: string;
    labelResults: string;
  }
> = {
  pt: {
    sectionAria: 'Projetos desenvolvidos',
    heading: 'Projetos que eu construí.',
    selectorAria: 'Selecionar projeto',
    chromeDesktop: 'App desktop em Electron, em versão web para teste',
    chromeChatbot: 'Chat do WhatsApp simulado, com o fluxo do backend ao lado',
    ctaDesktop: 'Abrir app interativo',
    ctaChatbot: 'Testar chatbot ao vivo',
    ctaIframe: 'Ver em tela cheia',
    ctaDetails: 'Ver detalhes',
    stageAriaDesktop: (title) => `Abrir aplicativo interativo de ${title}`,
    stageAriaChatbot: (title) => `Abrir sandbox interativo de ${title}`,
    stageAriaIframe: (title) => `Expandir preview interativo de ${title} em tela cheia`,
    posterAlt: (title) => `Captura real da interface de ${title}`,
    overlayDesktop: 'Clique no print ou em "Abrir app interativo" para testar ao vivo',
    overlayChatbot:
      'Clique no print ou em "Testar chatbot ao vivo" para interagir com o fluxo backend',
    overlayIframe: 'Clique no print ou em "Ver em tela cheia" para expandir e usar ao vivo',
    openNewTab: 'Abrir em nova aba',
    viewRepo: 'Ver repositório',
    privateBadge: 'Código privado / uso interno',
    labelBuilt: 'O que foi desenvolvido',
    labelProblem: 'Problema resolvido',
    labelContribution: 'Contribuição e desafios',
    labelResults: 'Resultados reais',
  },
  en: {
    sectionAria: 'Projects built',
    heading: "Projects I've built.",
    selectorAria: 'Select project',
    chromeDesktop: 'Electron desktop app, web version for testing',
    chromeChatbot: 'Simulated WhatsApp chat with the backend flow alongside',
    ctaDesktop: 'Open interactive app',
    ctaChatbot: 'Try chatbot live',
    ctaIframe: 'View fullscreen',
    ctaDetails: 'View details',
    stageAriaDesktop: (title) => `Open interactive desktop app for ${title}`,
    stageAriaChatbot: (title) => `Open interactive sandbox for ${title}`,
    stageAriaIframe: (title) => `Expand live preview of ${title} to fullscreen`,
    posterAlt: (title) => `Interface screenshot of ${title}`,
    overlayDesktop: 'Click the preview or "Open interactive app" to try it live',
    overlayChatbot: 'Click the preview or "Try chatbot live" to inspect the backend pipeline',
    overlayIframe: 'Click the preview or "View fullscreen" to expand and interact live',
    openNewTab: 'Open in new tab',
    viewRepo: 'View repository',
    privateBadge: 'Private code / internal use',
    labelBuilt: 'What I built',
    labelProblem: 'Problem solved',
    labelContribution: 'Contribution & challenges',
    labelResults: 'Real outcomes',
  },
};

export function ProjectsSection() {
  const { locale } = useLocale();
  const projects = PROJECTS_BY_LOCALE[locale];
  const copy = PROJECTS_UI_COPY[locale];
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalProjectId, setModalProjectId] = useState<string | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);

  const previewStageRef = useRef<HTMLDivElement | null>(null);
  const articleRef = useRef<HTMLElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openButtonRef = useRef<HTMLButtonElement | null>(null);


  const current = projects[activeIndex] ?? projects[0];
  const modalProject = modalProjectId
    ? (projects.find((item) => item.id === modalProjectId) ?? null)
    : null;

  useEffect(() => {
    scrollChipIntoView(trackRef.current, chipRefs.current[activeIndex] ?? null);
  }, [activeIndex]);

  const selectProject = (idx: number) => {
    setActiveIndex(idx);
    alignContentBelowStickyBar(barRef.current, articleRef.current);
  };
  const hasVisualStage = Boolean(
    ((current.previewType === 'iframe' ||
      current.previewType === 'desktop-app' ||
      current.previewType === 'chatbot-demo') &&
      current.posterUrl) ||
      current.videoUrl,
  );

  const handleOpenFullscreen = () => {
    setOriginRect(previewStageRef.current?.getBoundingClientRect() ?? null);
    setModalProjectId(current.id);
  };

  const handleCloseModal = useCallback(() => {
    setModalProjectId(null);
  }, []);

  return (
    <section
      id="projetos"
      aria-label={copy.sectionAria}
      className="scroll-mt-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
    >
      <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-28">
        <h2 className="font-display text-3xl leading-[1.1] text-[var(--text-primary)] sm:text-5xl">
              {copy.heading}
            </h2>


        {/* Project selector (sticky horizontal chip strip on mobile) */}
        <div ref={barRef} data-testid="projetos-sticky-bar" className="mobile-sticky-bar mt-10 mb-6">
          <div
            ref={trackRef}
            role="group"
            aria-label={copy.selectorAria}
            className="mobile-sticky-track no-scrollbar grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          >
            {projects.map((project, idx) => {
              const selected = idx === activeIndex;

              return (
                <button
                  key={project.id}
                  ref={(el) => {
                    chipRefs.current[idx] = el;
                  }}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => selectProject(idx)}
                  onKeyDown={(event) => {
                    let nextIdx: number | null = null;
                    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % projects.length;
                    else if (event.key === 'ArrowLeft')
                      nextIdx = (idx - 1 + projects.length) % projects.length;
                    else if (event.key === 'Home') nextIdx = 0;
                    else if (event.key === 'End') nextIdx = projects.length - 1;

                    if (nextIdx !== null) {
                      event.preventDefault();
                      selectProject(nextIdx);
                      chipRefs.current[nextIdx]?.focus({ preventScroll: true });
                    }
                  }}
                  className={`mobile-sticky-chip cursor-pointer border-b-2 py-4 pr-4 text-left transition-colors duration-200 ${
                    selected
                      ? 'border-[var(--accent)] text-[var(--text-primary)]'
                      : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="block text-sm font-semibold sm:text-base">{project.title}</span>
                  <span className="mobile-only-hide mt-1 block text-xs leading-relaxed text-[var(--text-muted)]">
                    {project.status}
                  </span>
                </button>
              );
            })}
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
            <div className="flex min-w-0 items-center text-xs">
              <span
                className={`truncate text-[var(--text-secondary)] ${
                  current.previewType === 'iframe' ? 'font-mono' : ''
                }`}
              >
                {current.previewType === 'desktop-app'
                  ? copy.chromeDesktop
                  : current.previewType === 'chatbot-demo'
                    ? copy.chromeChatbot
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
                  ? copy.ctaDesktop
                  : current.previewType === 'chatbot-demo'
                    ? copy.ctaChatbot
                    : current.previewType === 'iframe'
                      ? copy.ctaIframe
                      : copy.ctaDetails}
              </span>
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
            {(current.previewType === 'iframe' ||
              current.previewType === 'desktop-app' ||
              current.previewType === 'chatbot-demo') &&
            current.posterUrl ? (
              <button
                type="button"
                onClick={handleOpenFullscreen}
                aria-label={
                  current.previewType === 'desktop-app'
                    ? copy.stageAriaDesktop(current.title)
                    : current.previewType === 'chatbot-demo'
                      ? copy.stageAriaChatbot(current.title)
                      : copy.stageAriaIframe(current.title)
                }
                className="group relative block h-full w-full cursor-zoom-in text-left"
              >
                <img
                  src={current.posterUrl}
                  alt={copy.posterAlt(current.title)}
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.012]"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-[var(--border-hairline)] bg-[#0e0f0e]/85 px-4 py-2.5 text-xs text-[var(--text-secondary)]">
                  <span>
                    {current.previewType === 'desktop-app'
                      ? copy.overlayDesktop
                      : current.previewType === 'chatbot-demo'
                        ? copy.overlayChatbot
                        : copy.overlayIframe}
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
                <h3 className="font-display text-2xl text-[var(--text-primary)] sm:text-4xl">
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
                    {copy.openNewTab}
                  </a>
                )}
                {current.repoUrl ? (
                  <a
                    href={current.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  >
                    {copy.viewRepo}
                  </a>
                ) : (
                  <span className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-3.5 py-2 text-xs text-[var(--text-muted)]">
                    {copy.privateBadge}
                  </span>
                )}
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-5 border-t border-[var(--border-hairline)] pt-6 text-xs leading-relaxed sm:grid-cols-2 lg:grid-cols-4 sm:text-sm">
              <div>
                <dt className="font-semibold text-[var(--text-primary)]">
                  {copy.labelBuilt}
                </dt>
                <dd className="mt-1.5 text-[var(--text-secondary)]">{current.built}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--text-primary)]">
                  {copy.labelProblem}
                </dt>
                <dd className="mt-1.5 text-[var(--text-secondary)]">{current.problem}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--text-primary)]">
                  {copy.labelContribution}
                </dt>
                <dd className="mt-1.5 text-[var(--text-secondary)]">
                  {current.contribution} {current.challenges}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--text-primary)]">
                  {copy.labelResults}
                </dt>
                <dd className="mt-1.5 text-[var(--text-secondary)]">{current.results}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[var(--border-hairline)] pt-4">
              {current.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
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
