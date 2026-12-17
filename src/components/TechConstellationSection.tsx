import { useEffect, useRef, useState } from 'react';
import { useScrollReveal } from '../hooks/useInteractiveEffects';
import { useLocale } from '../i18n/LocaleContext';
import type { Locale } from '../i18n/locale';
import {
  MOBILE_COMPACT_BAR_QUERY,
  alignContentBelowStickyBar,
  isMobileCompactBar,
  scrollChipIntoView,
} from '../utils/viewport';

interface DomainSpec {
  id: string;
  index: string;
  label: string;
  headline: string;
  plainSummary: string;
  items: { name: string; context: string; note?: string }[];
  related: string[];
}

const SKILLS_COPY: Record<
  Locale,
  {
    sectionAria: string;
    eyebrow: string;
    heading: string;
    subtitle: string;
    tablistAria: string;
    connectsWith: string;
    domains: DomainSpec[];
  }
> = {
  pt: {
    sectionAria: 'Competências e tecnologias',
    eyebrow: '03 · Competências e Tecnologias',
    heading: 'O que eu uso e onde usei.',
    subtitle: 'Cada tecnologia aparece com o uso que fiz dela.',
    tablistAria: 'Áreas de competência',
    connectsWith: 'Conecta com:',
    domains: [
      {
        id: 'frontend',
        index: '01',
        label: 'Frontend',
        headline: 'Sites e interfaces que funcionam no computador e no celular.',
        plainSummary:
          'É o que o visitante vê e usa na tela — garante leitura clara e bom funcionamento no celular e no computador.',
        items: [
          { name: 'JavaScript (ES6+)', context: 'Base de lógica interativa, DOM e aplicações web/desktop.' },
          { name: 'React 19 & Vite', context: 'Portfólios em produção e simulações com estado controlado.' },
          { name: 'HTML5 Semântico & CSS3', context: 'Hierarquia limpa, container queries e layout responsivo.' },
          { name: 'Tailwind CSS & Bootstrap 5', context: 'Design systems enxutos, tokens globais e prototipagem rápida.' },
          { name: 'TypeScript', context: 'Tipagem estrita para contratos de estado e componentes.', note: 'Em estudo' },
        ],
        related: ['Automação', 'Inteligência Artificial'],
      },
      {
        id: 'backend',
        index: '02',
        label: 'Backend',
        headline: 'APIs REST em Node.js, com validação das entradas.',
        plainSummary:
          'É a parte dos bastidores que recebe os pedidos do usuário, confere os dados e devolve a resposta certa.',
        items: [
          { name: 'Node.js (ESM)', context: 'Serviços locais, integrações e testes nativos com node --test.' },
          { name: 'Express v5', context: 'Rotas REST JSON/HTTP organizadas por responsabilidade.' },
          { name: 'Zod', context: 'Validação explícita de payloads e fronteiras de entrada.' },
          { name: 'APIs REST & ViaCEP', context: 'Consumo e exposição de endpoints estruturados.' },
        ],
        related: ['Banco de Dados', 'Inteligência Artificial'],
      },
      {
        id: 'banco',
        index: '03',
        label: 'Banco de Dados',
        headline: 'Dados em PostgreSQL.',
        plainSummary:
          'Onde as informações ficam guardadas com segurança para serem consultadas rápido sem perda de dados.',
        items: [
          { name: 'PostgreSQL', context: 'Modelagem relacional, CRUD, transações e restrições NOT NULL.' },
          { name: 'Queries Parametrizadas', context: 'Prevenção de SQL Injection e integridade nas operações.' },
        ],
        related: ['Backend', 'Infraestrutura'],
      },
      {
        id: 'infraestrutura',
        index: '04',
        label: 'Infraestrutura',
        headline: 'Servidores Linux e suporte de TI.',
        plainSummary:
          'Cuida dos servidores, computadores e redes para manter sites e ferramentas estáveis no dia a dia.',
        items: [
          { name: 'VPS Linux & SSH', context: 'Configuração de servidor, ambientes de staging/produção e segurança.' },
          { name: 'Docker & Docker Compose', context: 'Empacotamento e ambientes locais reproduzíveis.', note: 'Em estudo' },
          { name: 'Help Desk / Windows & Redes', context: 'Montagem, manutenção preventiva, configuração Windows e apoio em switches.' },
        ],
        related: ['DevOps', 'Banco de Dados'],
      },
      {
        id: 'devops',
        index: '05',
        label: 'DevOps',
        headline: 'Git e publicação dos projetos.',
        plainSummary:
          'Organiza as versões do código e permite publicar atualizações com segurança sem tirar o site do ar.',
        items: [
          { name: 'Git & GitHub', context: 'Controle de versão, histórico limpo e organização de repositórios.' },
          { name: 'Vercel', context: 'Deploy contínuo de projetos front-end em produção.' },
          { name: 'Staging & Produção com TOTP', context: 'Fluxo de aprovação controlada e portal administrativo restrito.' },
        ],
        related: ['Infraestrutura', 'Automação'],
      },
      {
        id: 'automacao',
        index: '06',
        label: 'Automação',
        headline: 'Testes automatizados.',
        plainSummary:
          'Testa os fluxos do site automaticamente antes de publicar, evitando falhas inesperadas para quem usa.',
        items: [
          { name: 'Testes E2E (Chrome DevTools / CDP)', context: 'Validação de 138 cenários E2E em portfólio de produção.' },
          { name: 'Vitest & Testing Library', context: 'Testes unitários, hooks com timers falsos e acessibilidade.' },
          { name: 'node --test & curl', context: 'Suítes de API e inspeção direta de endpoints HTTP.' },
        ],
        related: ['Frontend', 'DevOps'],
      },
      {
        id: 'ia',
        index: '07',
        label: 'Inteligência Artificial',
        headline: 'Agentes de IA e a API do Gemini.',
        plainSummary:
          'Usa inteligência artificial para organizar informações e apoiar tarefas repetitivas com revisão humana.',
        items: [
          { name: 'IA Agêntica (Antigravity & Claude)', context: 'Separação entre arquitetura, implementação, auditoria e documentação Markdown.' },
          { name: 'Google Gemini API', context: 'Structured Outputs e fallback de modelos integrados ao Chatbot de Tarefas.' },
        ],
        related: ['Frontend', 'Backend'],
      },
    ],
  },
  en: {
    sectionAria: 'Skills and technologies',
    eyebrow: '03 · Skills & Technologies',
    heading: 'What I use and where I used it.',
    subtitle: 'Each technology is listed alongside how I actually used it.',
    tablistAria: 'Skill areas',
    connectsWith: 'Connects with:',
    domains: [
      {
        id: 'frontend',
        index: '01',
        label: 'Frontend',
        headline: 'Websites and interfaces built for both desktop and mobile.',
        plainSummary:
          'What visitors see and interact with — keeping reading comfortable and interactions smooth on phones and desktops.',
        items: [
          { name: 'JavaScript (ES6+)', context: 'Interactive logic, DOM workflows, and web/desktop apps.' },
          { name: 'React 19 & Vite', context: 'Production portfolios and stateful interactive simulations.' },
          { name: 'Semantic HTML5 & CSS3', context: 'Clean document hierarchy, container queries, and responsive layouts.' },
          { name: 'Tailwind CSS & Bootstrap 5', context: 'Lean design systems, global tokens, and rapid prototyping.' },
          { name: 'TypeScript', context: 'Strict typing for component props and state contracts.', note: 'Learning' },
        ],
        related: ['Automation', 'Artificial Intelligence'],
      },
      {
        id: 'backend',
        index: '02',
        label: 'Backend',
        headline: 'REST APIs in Node.js with input validation.',
        plainSummary:
          'The behind-the-scenes layer that receives user requests, validates data, and returns reliable responses.',
        items: [
          { name: 'Node.js (ESM)', context: 'Local services, integrations, and native testing with node --test.' },
          { name: 'Express v5', context: 'JSON/HTTP REST routes organized by responsibility.' },
          { name: 'Zod', context: 'Explicit payload validation at external boundaries.' },
          { name: 'REST APIs & ViaCEP', context: 'Consuming and exposing structured HTTP endpoints.' },
        ],
        related: ['Databases', 'Artificial Intelligence'],
      },
      {
        id: 'banco',
        index: '03',
        label: 'Databases',
        headline: 'Relational data in PostgreSQL.',
        plainSummary:
          'Where records are stored safely so they can be queried quickly without losing integrity.',
        items: [
          { name: 'PostgreSQL', context: 'Relational modeling, CRUD, transactions, and NOT NULL constraints.' },
          { name: 'Parameterized Queries', context: 'SQL Injection prevention and consistent writes.' },
        ],
        related: ['Backend', 'Infrastructure'],
      },
      {
        id: 'infraestrutura',
        index: '04',
        label: 'Infrastructure',
        headline: 'Linux servers and hands-on IT support.',
        plainSummary:
          'Keeps servers, workstations, and networks running reliably in day-to-day operations.',
        items: [
          { name: 'Linux VPS & SSH', context: 'Server configuration, staging/production environments, and hardening.' },
          { name: 'Docker & Docker Compose', context: 'Packaging and reproducible local environments.', note: 'Learning' },
          { name: 'IT Help Desk / Windows & Networks', context: 'PC assembly, preventive maintenance, Windows setup, and basic switch support.' },
        ],
        related: ['DevOps', 'Databases'],
      },
      {
        id: 'devops',
        index: '05',
        label: 'DevOps',
        headline: 'Git workflows and deployment pipelines.',
        plainSummary:
          'Keeps code versions organized and ships updates cleanly without taking sites offline.',
        items: [
          { name: 'Git & GitHub', context: 'Version control, clean commit history, and repository structure.' },
          { name: 'Vercel', context: 'Continuous deployment for production front-end projects.' },
          { name: 'Staging & Production with TOTP', context: 'Controlled approval flow and restricted admin portal.' },
        ],
        related: ['Infrastructure', 'Automation'],
      },
      {
        id: 'automacao',
        index: '06',
        label: 'Automation',
        headline: 'Automated testing before shipping.',
        plainSummary:
          'Verifies key flows automatically before deployment to catch regressions before users do.',
        items: [
          { name: 'E2E Testing (Chrome DevTools / CDP)', context: 'Validated 138 end-to-end scenarios on a production portfolio.' },
          { name: 'Vitest & Testing Library', context: 'Unit tests, fake-timer hooks, and accessibility checks.' },
          { name: 'node --test & curl', context: 'API test suites and direct HTTP endpoint verification.' },
        ],
        related: ['Frontend', 'DevOps'],
      },
      {
        id: 'ia',
        index: '07',
        label: 'Artificial Intelligence',
        headline: 'AI agents and the Gemini API.',
        plainSummary:
          'Uses AI to structure information and support repetitive tasks with human review.',
        items: [
          { name: 'Agentic AI (Antigravity & Claude)', context: 'Separating architecture, implementation, review, and Markdown documentation.' },
          { name: 'Google Gemini API', context: 'Structured Outputs and model fallback integrated into the Task Chatbot.' },
        ],
        related: ['Frontend', 'Backend'],
      },
    ],
  },
};

export function TechConstellationSection() {
  const { locale } = useLocale();
  const copy = SKILLS_COPY[locale];
  const domains = copy.domains;
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const [activeId, setActiveId] = useState<string>('frontend');
  const [isCompactBar, setIsCompactBar] = useState(isMobileCompactBar);
  const barRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const active = domains.find((d) => d.id === activeId) ?? domains[0];

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(MOBILE_COMPACT_BAR_QUERY);
    const handleChange = (event: MediaQueryListEvent) => setIsCompactBar(event.matches);
    mq.addEventListener?.('change', handleChange);
    return () => mq.removeEventListener?.('change', handleChange);
  }, []);

  useEffect(() => {
    scrollChipIntoView(trackRef.current, tabRefs.current[activeId] ?? null);
  }, [activeId]);

  const selectDomain = (domainId: string) => {
    setActiveId(domainId);
    alignContentBelowStickyBar(barRef.current, panelRef.current);
  };

  return (
    <section
      id="competencias"
      ref={ref}
      aria-label={copy.sectionAria}
      className={`reveal-section scroll-mt-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-32">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
              {copy.eyebrow}
            </p>
            <h2 className="font-display mt-3 text-3xl leading-[1.08] font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
              {copy.heading}
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-[var(--text-muted)]">
            {copy.subtitle}
          </p>
        </div>

        <div className="flex flex-col gap-6 sm:gap-8 lg:grid lg:grid-cols-12 lg:gap-12">
          {/* Left Typographic Domain Index (sticky horizontal chip strip on mobile) */}
          <div ref={barRef} data-testid="competencias-sticky-bar" className="mobile-sticky-bar lg:col-span-4">
            <div
              ref={trackRef}
              role="tablist"
              aria-label={copy.tablistAria}
              aria-orientation={isCompactBar ? 'horizontal' : 'vertical'}
              className="mobile-sticky-track no-scrollbar flex flex-col divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]"
            >
              {domains.map((domain, idx) => {
                const isSelected = domain.id === active.id;
                return (
                  <button
                    key={domain.id}
                    ref={(el) => {
                      tabRefs.current[domain.id] = el;
                    }}
                    id={`domain-tab-${domain.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={`domain-panel-${domain.id}`}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => selectDomain(domain.id)}
                    onKeyDown={(event) => {
                      let nextIdx: number | null = null;
                      if (event.key === 'ArrowDown' || event.key === 'ArrowRight')
                        nextIdx = (idx + 1) % domains.length;
                      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft')
                        nextIdx = (idx - 1 + domains.length) % domains.length;
                      else if (event.key === 'Home') nextIdx = 0;
                      else if (event.key === 'End') nextIdx = domains.length - 1;

                      if (nextIdx !== null) {
                        event.preventDefault();
                        const nextDomain = domains[nextIdx];
                        selectDomain(nextDomain.id);
                        tabRefs.current[nextDomain.id]?.focus({ preventScroll: true });
                      }
                    }}
                    className={`mobile-sticky-chip relative flex min-h-[52px] w-full cursor-pointer items-center justify-between px-3 py-3 text-left transition-[background-color,color,transform] duration-150 active:scale-[0.99] ${
                      isSelected
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/50 hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mobile-only-hide pointer-events-none absolute top-1.5 bottom-1.5 left-0 w-[2px] origin-center rounded-full bg-[var(--accent)] transition-transform duration-200 ease-out ${
                        isSelected ? 'scale-y-100' : 'scale-y-0'
                      }`}
                    />
                    <span className="flex items-baseline gap-2 sm:gap-3">
                      <span
                        className={`tabular-nums font-mono text-xs ${
                          isSelected ? 'text-[var(--accent-editorial)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {domain.index}
                      </span>
                      <span className="text-xs font-medium sm:text-sm">{domain.label}</span>
                    </span>
                    <span className="mobile-only-hide tabular-nums font-mono text-[11px] text-[var(--text-muted)]">
                      {domain.items.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Editorial Domain Specification Stage */}
          <div
            ref={panelRef}
            key={active.id}
            id={`domain-panel-${active.id}`}
            role="tabpanel"
            aria-labelledby={`domain-tab-${active.id}`}
            className="panel-glide-enter flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-10 lg:col-span-8"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="tabular-nums font-mono text-xs uppercase tracking-wider text-[var(--accent-editorial)]">
                  {active.index} · {active.label}
                </span>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>{copy.connectsWith}</span>
                  {active.related.map((rel) => (
                    <span
                      key={rel}
                      className="rounded-full border border-[var(--border-hairline)] px-2.5 py-0.5 text-[var(--text-secondary)]"
                    >
                      {rel}
                    </span>
                  ))}
                </div>
              </div>

              <h3 className="font-display mt-4 text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
                {active.headline}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {active.plainSummary}
              </p>

              <ul className="mt-8 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                {active.items.map((item) => (
                  <li
                    key={item.name}
                    className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                  >
                    <div className="flex items-center gap-2 sm:col-span-5">
                      <span className="text-sm font-medium text-[var(--text-primary)]">
                        {item.name}
                      </span>
                      {item.note && (
                        <span className="rounded-full border border-[var(--border-strong)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]">
                          {item.note}
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:col-span-7 sm:text-sm">
                      {item.context}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
