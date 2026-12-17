import { useEffect, useSyncExternalStore } from 'react';
import type { Locale } from '../i18n/locale';
import { localizeLogEntry } from './demoLocale';
import type { ExplorerSnapshot, FileDiff, FileNode, FileStatus, SimulationSnapshot } from './types';

export const DEMO_PROMPT = `Crie um website institucional editorial para o Atelier Kova, um estúdio fictício de arquitetura contemporânea e design de interiores em São Paulo.

Objetivo e Transparência:
Transmitir rigor construtivo e minimalismo mineral para clientes residenciais e culturais, deixando explícito que o estúdio é fictício e sem métricas ou prêmios inventados.

Estrutura e Identidade Visual:
- Paleta mineral (alabastro #F7F5F0, carvão #181816, fio #DDD7CB e argila #8B5E3C), cantos retos e fotografias reais em WebP com créditos abertos.
- Navegação canônica (5 links): Projetos, Estúdio, Processo, Serviços e Contato.
- Seções: Header responsivo, Hero fotográfico, Projetos com filtros e grade assimétrica (4 obras), Ficha Técnica interativa, Estúdio, Processo em 4 etapas, Serviços, Formulário de contato local (sem envio externo) e Footer completo.

Processo Agêntico e Documentação:
- Consultar as 6 skills (planejamento, direcao-de-arte, html-semantico, css-responsivo, acessibilidade, auditoria-qa) antes de agir.
- Construir HTML5 semântico completo (6/6) antes do CSS progressivo (8/8), auditar 375px, corrigir e revalidar.
- Manter PLAN.md, PROJECT.md, ARCHITECTURE.md, TASKS.md, memória/ADRs, relatório AUD-001 e DELIVERY_SUMMARY.md sincronizados.`;

export const DEMO_PROMPT_EN = `Build an editorial studio website for Atelier Kova, a fictional contemporary architecture and interior design practice in São Paulo.

Goal & Transparency:
Convey structural rigor and mineral minimalism for residential and cultural projects while making it explicit that the studio is fictional, with zero invented awards or metrics.

Structure & Visual Identity:
- Mineral palette (alabaster #F7F5F0, charcoal #181816, hairline #DDD7CB, clay #8B5E3C), crisp square edges, and openly licensed WebP photography with credits.
- Canonical 5-link navigation: Projects, Studio, Process, Services, and Contact.
- Sections: Responsive Header, Full-bleed Hero, Filterable Asymmetric Projects Grid (4 works), Interactive Spec Sheet, Studio, 4-Step Process, Services, Local Contact Form (no external submission), and Full Footer.

Agentic Process & Documentation:
- Read all 6 skills (planning, art direction, semantic HTML, responsive CSS, accessibility, QA audit) before acting.
- Build full semantic HTML5 (6/6) before progressive CSS (8/8), audit at 375px, fix, and revalidate.
- Keep PLAN.md, PROJECT.md, ARCHITECTURE.md, TASKS.md, ADRs, AUD-001 audit report, and DELIVERY_SUMMARY.md synchronized.`;

export function getDemoPrompt(locale: Locale = 'pt'): string {
  return locale === 'en' ? DEMO_PROMPT_EN : DEMO_PROMPT;
}

export type DocsCatalogStatus = 'idle' | 'ready' | 'error';

const loadedCatalogs: Partial<Record<Locale, Record<string, string>>> = {};
const loadPromises: Partial<Record<Locale, Promise<Record<string, string>>>> = {};
const loadErrors: Partial<Record<Locale, boolean>> = {};
const listeners = new Set<() => void>();

function notifyWorkspaceDocListeners(): void {
  listeners.forEach((cb) => cb());
}

function subscribeWorkspaceDocs(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getWorkspaceDocsStatus(locale: Locale): DocsCatalogStatus {
  if (loadedCatalogs[locale]) return 'ready';
  if (loadErrors[locale]) return 'error';
  return 'idle';
}

export function preloadWorkspaceDocs(locale: Locale = 'pt'): Promise<Record<string, string>> {
  const cached = loadedCatalogs[locale];
  if (cached) {
    return Promise.resolve(cached);
  }
  if (!loadPromises[locale]) {
    delete loadErrors[locale];
    const loader =
      locale === 'en'
        ? import('./rawDocsCatalogEn').then((mod) => mod.RAW_DOCS_CATALOG_EN)
        : import('./rawDocsCatalog').then((mod) => mod.RAW_DOCS_CATALOG);
    loadPromises[locale] = loader
      .then((catalog) => {
        loadedCatalogs[locale] = catalog;
        delete loadErrors[locale];
        notifyWorkspaceDocListeners();
        return catalog;
      })
      .catch((error) => {
        loadErrors[locale] = true;
        notifyWorkspaceDocListeners();
        throw error;
      })
      .finally(() => {
        delete loadPromises[locale];
      });
  }
  return loadPromises[locale]!;
}

export function isWorkspaceDocsLoaded(locale: Locale = 'pt'): boolean {
  return Boolean(loadedCatalogs[locale]);
}

export function useWorkspaceDocsStatus(
  locale: Locale = 'pt',
  enabled = true,
): DocsCatalogStatus {
  const status = useSyncExternalStore(
    subscribeWorkspaceDocs,
    () => getWorkspaceDocsStatus(locale),
    () => getWorkspaceDocsStatus(locale),
  );

  useEffect(() => {
    if (!enabled || loadedCatalogs[locale]) return;
    void preloadWorkspaceDocs(locale).catch(() => {});
  }, [locale, enabled]);

  return status;
}

export function useWorkspaceDocsReady(locale: Locale = 'pt', enabled = true): boolean {
  return useWorkspaceDocsStatus(locale, enabled) === 'ready';
}

export const WORKSPACE_TREE: FileNode[] = [
  {
    path: 'atelier-kova',
    name: 'atelier-kova',
    type: 'folder',
    children: [
      { path: 'atelier-kova/DELIVERY_SUMMARY.md', name: 'DELIVERY_SUMMARY.md', type: 'file' },
      { path: 'atelier-kova/PLAN.md', name: 'PLAN.md', type: 'file' },
      { path: 'atelier-kova/PROJECT.md', name: 'PROJECT.md', type: 'file' },
      { path: 'atelier-kova/ARCHITECTURE.md', name: 'ARCHITECTURE.md', type: 'file' },
      { path: 'atelier-kova/TASKS.md', name: 'TASKS.md', type: 'file' },
      {
        path: 'atelier-kova/skills',
        name: 'skills',
        type: 'folder',
        children: [
          {
            path: 'atelier-kova/skills/planejamento',
            name: 'planejamento',
            type: 'folder',
            children: [
              {
                path: 'atelier-kova/skills/planejamento/SKILL.md',
                name: 'SKILL.md',
                type: 'file',
              },
            ],
          },
          {
            path: 'atelier-kova/skills/direcao-de-arte',
            name: 'direcao-de-arte',
            type: 'folder',
            children: [
              {
                path: 'atelier-kova/skills/direcao-de-arte/SKILL.md',
                name: 'SKILL.md',
                type: 'file',
              },
            ],
          },
          {
            path: 'atelier-kova/skills/html-semantico',
            name: 'html-semantico',
            type: 'folder',
            children: [
              {
                path: 'atelier-kova/skills/html-semantico/SKILL.md',
                name: 'SKILL.md',
                type: 'file',
              },
            ],
          },
          {
            path: 'atelier-kova/skills/css-responsivo',
            name: 'css-responsivo',
            type: 'folder',
            children: [
              {
                path: 'atelier-kova/skills/css-responsivo/SKILL.md',
                name: 'SKILL.md',
                type: 'file',
              },
            ],
          },
          {
            path: 'atelier-kova/skills/acessibilidade',
            name: 'acessibilidade',
            type: 'folder',
            children: [
              {
                path: 'atelier-kova/skills/acessibilidade/SKILL.md',
                name: 'SKILL.md',
                type: 'file',
              },
            ],
          },
          {
            path: 'atelier-kova/skills/auditoria-qa',
            name: 'auditoria-qa',
            type: 'folder',
            children: [
              {
                path: 'atelier-kova/skills/auditoria-qa/SKILL.md',
                name: 'SKILL.md',
                type: 'file',
              },
            ],
          },
        ],
      },
      {
        path: 'atelier-kova/agents',
        name: 'agents',
        type: 'folder',
        children: [
          { path: 'atelier-kova/agents/orchestrator.md', name: 'orchestrator.md', type: 'file' },
          { path: 'atelier-kova/agents/architect.md', name: 'architect.md', type: 'file' },
          { path: 'atelier-kova/agents/developer.md', name: 'developer.md', type: 'file' },
          { path: 'atelier-kova/agents/auditor.md', name: 'auditor.md', type: 'file' },
        ],
      },
      {
        path: 'atelier-kova/memory',
        name: 'memory',
        type: 'folder',
        children: [
          {
            path: 'atelier-kova/memory/project-context.md',
            name: 'project-context.md',
            type: 'file',
          },
          { path: 'atelier-kova/memory/decisions.md', name: 'decisions.md', type: 'file' },
          { path: 'atelier-kova/memory/discoveries.md', name: 'discoveries.md', type: 'file' },
          {
            path: 'atelier-kova/memory/lessons-learned.md',
            name: 'lessons-learned.md',
            type: 'file',
          },
        ],
      },
      {
        path: 'atelier-kova/tasks',
        name: 'tasks',
        type: 'folder',
        children: [{ path: 'atelier-kova/tasks/task-001.md', name: 'task-001.md', type: 'file' }],
      },
      {
        path: 'atelier-kova/artifacts',
        name: 'artifacts',
        type: 'folder',
        children: [
          {
            path: 'atelier-kova/artifacts/reports',
            name: 'reports',
            type: 'folder',
            children: [
              {
                path: 'atelier-kova/artifacts/reports/audit-report.md',
                name: 'audit-report.md',
                type: 'file',
              },
            ],
          },
          {
            path: 'atelier-kova/artifacts/generated-docs',
            name: 'generated-docs',
            type: 'folder',
            children: [
              {
                path: 'atelier-kova/artifacts/generated-docs/responsive-fix-notes.md',
                name: 'responsive-fix-notes.md',
                type: 'file',
              },
            ],
          },
        ],
      },
      {
        path: 'atelier-kova/logs',
        name: 'logs',
        type: 'folder',
        children: [
          {
            path: 'atelier-kova/logs/execution-history.md',
            name: 'execution-history.md',
            type: 'file',
          },
        ],
      },
    ],
  },
];

// Progressive creation: initially only agent definitions and skills exist; project docs are created during the timeline.
export const INITIAL_FILE_STATUSES: Record<string, FileStatus> = {
  'atelier-kova/DELIVERY_SUMMARY.md': 'hidden',
  'atelier-kova/PLAN.md': 'hidden',
  'atelier-kova/PROJECT.md': 'hidden',
  'atelier-kova/ARCHITECTURE.md': 'hidden',
  'atelier-kova/TASKS.md': 'hidden',
  'atelier-kova/skills/planejamento/SKILL.md': 'idle',
  'atelier-kova/skills/direcao-de-arte/SKILL.md': 'idle',
  'atelier-kova/skills/html-semantico/SKILL.md': 'idle',
  'atelier-kova/skills/css-responsivo/SKILL.md': 'idle',
  'atelier-kova/skills/acessibilidade/SKILL.md': 'idle',
  'atelier-kova/skills/auditoria-qa/SKILL.md': 'idle',
  'atelier-kova/agents/orchestrator.md': 'idle',
  'atelier-kova/agents/architect.md': 'idle',
  'atelier-kova/agents/developer.md': 'idle',
  'atelier-kova/agents/auditor.md': 'idle',
  'atelier-kova/memory/project-context.md': 'hidden',
  'atelier-kova/memory/decisions.md': 'hidden',
  'atelier-kova/memory/discoveries.md': 'hidden',
  'atelier-kova/memory/lessons-learned.md': 'hidden',
  'atelier-kova/tasks/task-001.md': 'hidden',
  'atelier-kova/artifacts/reports/audit-report.md': 'hidden',
  'atelier-kova/artifacts/generated-docs/responsive-fix-notes.md': 'hidden',
  'atelier-kova/logs/execution-history.md': 'hidden',
};

export const DEFAULT_EXPANDED_FOLDERS: Record<string, boolean> = {
  'atelier-kova': true,
  'atelier-kova/skills': false,
  'atelier-kova/skills/planejamento': false,
  'atelier-kova/skills/direcao-de-arte': false,
  'atelier-kova/skills/html-semantico': false,
  'atelier-kova/skills/css-responsivo': false,
  'atelier-kova/skills/acessibilidade': false,
  'atelier-kova/skills/auditoria-qa': false,
  'atelier-kova/agents': false,
  'atelier-kova/memory': true,
  'atelier-kova/tasks': true,
  'atelier-kova/artifacts': true,
  'atelier-kova/artifacts/reports': true,
  'atelier-kova/artifacts/generated-docs': true,
  'atelier-kova/logs': true,
};

export function hasVisibleDescendant(
  node: FileNode,
  fileStatuses: Record<string, FileStatus>,
): boolean {
  if (node.type === 'file') {
    return (fileStatuses[node.path] ?? 'idle') !== 'hidden';
  }
  return (node.children ?? []).some((child) => hasVisibleDescendant(child, fileStatuses));
}

export const FILE_OWNERS: Record<string, string> = {
  'atelier-kova/DELIVERY_SUMMARY.md': 'Orchestrator',
  'atelier-kova/PLAN.md': 'Orchestrator',
  'atelier-kova/PROJECT.md': 'Orchestrator',
  'atelier-kova/ARCHITECTURE.md': 'Architect',
  'atelier-kova/TASKS.md': 'Orchestrator',
  'atelier-kova/skills/planejamento/SKILL.md': 'Orchestrator',
  'atelier-kova/skills/direcao-de-arte/SKILL.md': 'Architect',
  'atelier-kova/skills/html-semantico/SKILL.md': 'Developer',
  'atelier-kova/skills/css-responsivo/SKILL.md': 'Developer',
  'atelier-kova/skills/acessibilidade/SKILL.md': 'Developer / Auditor',
  'atelier-kova/skills/auditoria-qa/SKILL.md': 'Auditor',
  'atelier-kova/agents/orchestrator.md': 'Orchestrator',
  'atelier-kova/agents/architect.md': 'Architect',
  'atelier-kova/agents/developer.md': 'Developer',
  'atelier-kova/agents/auditor.md': 'Auditor',
  'atelier-kova/memory/project-context.md': 'Architect',
  'atelier-kova/memory/decisions.md': 'Architect / Developer',
  'atelier-kova/memory/discoveries.md': 'Developer / Auditor',
  'atelier-kova/memory/lessons-learned.md': 'Auditor',
  'atelier-kova/tasks/task-001.md': 'Orchestrator / Developer',
  'atelier-kova/artifacts/reports/audit-report.md': 'Auditor',
  'atelier-kova/artifacts/generated-docs/responsive-fix-notes.md': 'Developer',
  'atelier-kova/logs/execution-history.md': 'Orchestrator',
};

function taskStatusLabel(done: boolean, active: boolean): string {
  if (done) return 'completed';
  if (active) return 'in_progress';
  return 'pending';
}

function applyTemplateTokens(raw: string, replacements: Record<string, string>): string {
  let out = raw;
  for (const [token, value] of Object.entries(replacements)) {
    out = out.split(token).join(value);
  }
  return out;
}

export function getFileContent(
  path: string,
  snapshot: ExplorerSnapshot,
  locale: Locale = 'pt',
): string {
  const isEn = locale === 'en';
  const catalog = loadedCatalogs[locale];

  if (!catalog) {
    if (loadErrors[locale]) {
      return isEn
        ? `# ${path}\n\nCould not load workspace documentation. Try switching languages or reloading the page.`
        : `# ${path}\n\nNão foi possível carregar a documentação do workspace. Tente alternar o idioma ou recarregar a página.`;
    }
    return isEn
      ? `# ${path}\n\nLoading workspace documentation...`
      : `# ${path}\n\nCarregando documentação do workspace...`;
  }

  const rawTemplate = catalog[path];
  if (!rawTemplate) {
    return isEn
      ? `# ${path}\n\nSimulated workspace Markdown file.`
      : `# ${path}\n\nArquivo Markdown do workspace simulado.`;
  }

  const { phase, stepIndex, htmlStep, cssStep, mobileMenuFixed, logEntries, submittedPrompt } =
    snapshot;
  const hasStarted = stepIndex >= 0;
  const t01Done = stepIndex >= 3;
  const t02Done = stepIndex >= 6;
  const t03Done = htmlStep >= 6;
  const t04Done = cssStep >= 8;
  const t05Done = phase === 'correcting' || phase === 'completed';
  const t06Done =
    (mobileMenuFixed && phase === 'completed') ||
    (phase === 'correcting' && snapshot.auditAlert?.agent === 'Auditor');
  const t06Active = phase === 'correcting' && snapshot.auditAlert?.agent === 'Developer';
  const t07Done = phase === 'completed' || (phase === 'correcting' && stepIndex >= 22);
  const t08Done = phase === 'completed';

  const effectivePrompt =
    submittedPrompt === DEMO_PROMPT || submittedPrompt === DEMO_PROMPT_EN
      ? getDemoPrompt(locale)
      : submittedPrompt;

  const quotedPrompt = effectivePrompt
    .split(/\r?\n/)
    .map((line) => (line.trim() === '' ? '>' : `> ${line}`))
    .join('\n');

  const localizedEntries = logEntries.map((entry) => localizeLogEntry(entry, locale));

  const logRows =
    localizedEntries.length === 0
      ? isEn
        ? '| 00:00.0 | System | Waiting for submit | `PROJECT.md` | Prompt ready | Submit manually |'
        : '| 00:00.0 | Sistema | Aguardando envio | `PROJECT.md` | Prompt pronto | Enviar manualmente |'
      : [
          ...localizedEntries
            .slice(0, -1)
            .map(
              (e) =>
                `| ${e.timestamp} | ${e.agent} | ${e.action} | \`${e.file}\` | ${e.result} | ${e.nextStep} |`,
            ),
          '[[CHANGED]]',
          (() => {
            const latest = localizedEntries[localizedEntries.length - 1];
            return `| ${latest.timestamp} | ${latest.agent} | ${latest.action} | \`${latest.file}\` | ${latest.result} | ${latest.nextStep} |`;
          })(),
          '[[/CHANGED]]',
        ].join('\n');

  const dec004Block = mobileMenuFixed
    ? isEn
      ? `\n\n[[CHANGED]]\n### DEC-004 — Collapsible Mobile Menu (44×44px)\n- **Context:** Audit \`AUD-001\` detected horizontal overflow across the 5 header links at \`375px\`.\n- **Decision:** collapse the horizontal list into a \`Menu\` button (\`44×44px\`, \`aria-expanded\`) connected to a vertical drawer.\n- **Consequences:** \`scrollWidth === 375px\` and zero horizontal overflow on smartphones.\n[[/CHANGED]]`
      : `\n\n[[CHANGED]]\n### DEC-004 — Menu Mobile Colapsável (44×44px)\n- **Contexto:** Auditoria \`AUD-001\` detectou overflow horizontal dos 5 links no header em \`375px\`.\n- **Decisão:** colapsar lista horizontal em botão \`Menu\` (\`44×44px\`, \`aria-expanded\`) conectado à gaveta vertical.\n- **Consequências:** \`scrollWidth === 375px\` e zero estouro horizontal em smartphones.\n[[/CHANGED]]`
    : '';

  const disc002Block =
    phase === 'auditing' || phase === 'correcting' || phase === 'completed'
      ? isEn
        ? `\n\n[[CHANGED]]\n### DISC-002 — Horizontal Overflow on Mobile (375px)\n- **Context:** Auditor inspection during \`T05\`.\n- **Evidence:** 5 inline links (\`white-space: nowrap\`) exceed the usable \`375px\` width.\n- **Impact:** HIGH severity.\n- **Required action:** apply \`DEC-004\`.\n[[/CHANGED]]`
        : `\n\n[[CHANGED]]\n### DISC-002 — Overflow Horizontal em Mobile (375px)\n- **Contexto:** inspeção do Auditor em \`T05\`.\n- **Evidência:** 5 links em linha única (\`white-space: nowrap\`) excedem a largura útil de \`375px\`.\n- **Impacto:** severidade ALTA.\n- **Ação necessária:** aplicar \`DEC-004\`.\n[[/CHANGED]]`
      : '';

  return applyTemplateTokens(rawTemplate, {
    '{{PHASE}}': phase,
    '{{HTML_STEP}}': String(htmlStep),
    '{{CSS_STEP}}': String(cssStep),
    '{{STEP_NUM}}': String(Math.max(0, stepIndex + 1)),
    '{{TOTAL_STEPS}}': String(snapshot.totalSteps),
    '{{MOBILE_STATUS}}': mobileMenuFixed
      ? isEn
        ? 'Fixed (44×44px)'
        : 'Corrigido (44×44px)'
      : isEn
        ? 'Awaiting audit/remediation'
        : 'Aguardando auditoria/correção',
    '{{T02_DONE}}': t02Done ? 'x' : ' ',
    '{{T03_DONE}}': t03Done ? 'x' : ' ',
    '{{T04_DONE}}': t04Done ? 'x' : ' ',
    '{{T06_DONE}}': t06Done ? 'x' : ' ',
    '{{T03_CHECK}}': t03Done ? 'x' : htmlStep > 0 ? '~' : ' ',
    '{{T04_CHECK}}': t04Done ? 'x' : cssStep > 0 ? '~' : ' ',
    '{{MOBILE_CHECK}}': mobileMenuFixed ? 'x' : ' ',
    '{{T01_STATUS}}': taskStatusLabel(t01Done, phase === 'prompt_sent' && stepIndex <= 3),
    '{{T02_STATUS}}': taskStatusLabel(
      t02Done,
      phase === 'prompt_sent' && stepIndex >= 4 && stepIndex <= 6,
    ),
    '{{T03_STATUS}}': taskStatusLabel(t03Done, phase === 'html_building'),
    '{{T04_STATUS}}': taskStatusLabel(t04Done, phase === 'css_building'),
    '{{T05_STATUS}}': taskStatusLabel(t05Done, phase === 'auditing'),
    '{{T06_STATUS}}': taskStatusLabel(t06Done, t06Active),
    '{{T07_STATUS}}': taskStatusLabel(t07Done, phase === 'correcting' && stepIndex >= 22),
    '{{T08_STATUS}}': taskStatusLabel(t08Done, phase === 'completed'),
    '{{PLAN_SUMMARY}}': t08Done
      ? isEn
        ? 'All 8 tasks marked `completed`.'
        : 'Todas as 8 tarefas em `completed`.'
      : hasStarted
        ? isEn
          ? `Running phase \`${phase}\` (${stepIndex + 1}/${snapshot.totalSteps}).`
          : `Execução na fase \`${phase}\` (${stepIndex + 1}/${snapshot.totalSteps}).`
        : isEn
          ? 'Waiting to start.'
          : 'Aguardando início.',
    '{{AUDITOR_VERDICT}}':
      phase === 'auditing'
        ? isEn
          ? 'Defect `AUD-001` detected at `375px`: horizontal overflow across the 5 header links.'
          : 'Falha `AUD-001` detectada em `375px`: overflow horizontal nos 5 links do cabeçalho.'
        : mobileMenuFixed
          ? isEn
            ? 'APPROVED POST-FIX: collapsible `44×44px` mobile menu verified with zero overflow.'
            : 'APROVADO PÓS-CORREÇÃO: menu mobile colapsável `44×44px` validado sem overflow.'
          : isEn
            ? 'Waiting for Developer to finish CSS 8/8.'
            : 'Aguardando conclusão da etapa CSS 8/8 pelo Developer.',
    '{{SUBMITTED_PROMPT}}': quotedPrompt,
    '{{AUDIT_STATUS}}': mobileMenuFixed
      ? isEn
        ? 'APPROVED POST-FIX'
        : 'APROVADO PÓS-CORREÇÃO'
      : isEn
        ? 'AWAITING FIX (T06)'
        : 'AGUARDANDO CORREÇÃO (T06)',
    '{{AUDIT_VERIFICATION}}': mobileMenuFixed
      ? isEn
        ? 'Revalidation at `375px` confirmed `scrollWidth === 375px`, zero horizontal overflow, and an accessible working menu button.'
        : 'Revalidação em `375px` confirmou `scrollWidth === 375px`, zero overflow horizontal e botão acessível funcional.'
      : isEn
        ? 'Release blocked pending Developer remediation.'
        : 'Entrega bloqueada até correção do Developer.',
    '{{DEC_004_BLOCK}}': dec004Block,
    '{{DISC_002_BLOCK}}': disc002Block,
    '{{LOG_ROWS}}': logRows,
  });
}

export function getFileDiff(
  path: string,
  snapshot: SimulationSnapshot,
  locale: Locale = 'pt',
): FileDiff | null {
  const { phase, stepIndex, htmlStep, cssStep, mobileMenuFixed } = snapshot;
  if (stepIndex < 0) return null;
  const isEn = locale === 'en';

  if (path === 'atelier-kova/TASKS.md') {
    if (phase === 'completed') {
      return {
        label: isEn ? 'T08 · Final consolidation' : 'T08 · Consolidação final',
        lines: isEn
          ? [
              { type: 'remove', text: '| **T08** | Consolidate delivery | Orchestrator | in_progress |' },
              { type: 'add', text: '| **T08** | Consolidate delivery | Orchestrator | completed |' },
            ]
          : [
              { type: 'remove', text: '| **T08** | Consolidar entrega | Orchestrator | in_progress |' },
              { type: 'add', text: '| **T08** | Consolidar entrega | Orchestrator | completed |' },
            ],
      };
    }
    if (phase === 'correcting' || mobileMenuFixed) {
      return {
        label: isEn ? 'T06 · Mobile fix' : 'T06 · Correção mobile',
        lines: isEn
          ? [
              { type: 'remove', text: '| **T06** | Fix 5-link header overflow | pending |' },
              { type: 'add', text: '| **T06** | Fix 5-link header overflow | completed |' },
            ]
          : [
              { type: 'remove', text: '| **T06** | Corrigir overflow dos 5 links | pending |' },
              { type: 'add', text: '| **T06** | Corrigir overflow dos 5 links | completed |' },
            ],
      };
    }
    if (phase === 'auditing') {
      return {
        label: isEn ? 'T05 · 375px Audit' : 'T05 · Auditoria 375px',
        lines: isEn
          ? [
              { type: 'remove', text: '| **T04** | Apply mineral CSS | in_progress |' },
              { type: 'add', text: '| **T04** | Apply mineral CSS | completed |' },
              { type: 'add', text: '| **T05** | Audit 375px responsiveness | in_progress |' },
            ]
          : [
              { type: 'remove', text: '| **T04** | Aplicar CSS mineral | in_progress |' },
              { type: 'add', text: '| **T04** | Aplicar CSS mineral | completed |' },
              { type: 'add', text: '| **T05** | Auditar responsividade 375px | in_progress |' },
            ],
      };
    }
    if (phase === 'css_building') {
      return {
        label: `T04 · CSS ${cssStep}/8`,
        lines: isEn
          ? [
              { type: 'remove', text: '| **T03** | Build HTML structure | in_progress |' },
              { type: 'add', text: '| **T03** | Build HTML structure | completed |' },
              { type: 'add', text: `| **T04** | Apply CSS (${cssStep}/8) | in_progress |` },
            ]
          : [
              { type: 'remove', text: '| **T03** | Construir estrutura HTML | in_progress |' },
              { type: 'add', text: '| **T03** | Construir estrutura HTML | completed |' },
              { type: 'add', text: `| **T04** | Aplicar CSS (${cssStep}/8) | in_progress |` },
            ],
      };
    }
    if (phase === 'html_building') {
      return {
        label: `T03 · HTML ${htmlStep}/6`,
        lines: isEn
          ? [
              { type: 'remove', text: '| **T03** | Build HTML structure | pending |' },
              { type: 'add', text: `| **T03** | Build HTML (${htmlStep}/6) | in_progress |` },
            ]
          : [
              { type: 'remove', text: '| **T03** | Construir estrutura HTML | pending |' },
              { type: 'add', text: `| **T03** | Construir HTML (${htmlStep}/6) | in_progress |` },
            ],
      };
    }
  }

  if (path === 'atelier-kova/artifacts/reports/audit-report.md') {
    if (mobileMenuFixed) {
      return {
        label: isEn ? 'Post-fix revalidation' : 'Revalidação pós-correção',
        lines: isEn
          ? [
              { type: 'remove', text: '- Status: AWAITING FIX (T06)' },
              { type: 'add', text: '- Status: APPROVED POST-FIX' },
            ]
          : [
              { type: 'remove', text: '- Status: AGUARDANDO CORREÇÃO (T06)' },
              { type: 'add', text: '- Status: APROVADO PÓS-CORREÇÃO' },
            ],
      };
    }
    return {
      label: isEn ? 'Finding AUD-001 logged' : 'Achado AUD-001 registrado',
      lines: isEn
        ? [
            { type: 'add', text: '- ID: AUD-001 | Severity: HIGH' },
            { type: 'add', text: '- Evidence: horizontal overflow at 375px across the 5 header links' },
          ]
        : [
            { type: 'add', text: '- ID: AUD-001 | Severidade: ALTA' },
            { type: 'add', text: '- Evidência: overflow horizontal em 375px nos 5 links do header' },
          ],
    };
  }

  if (path === 'atelier-kova/memory/decisions.md' && mobileMenuFixed) {
    return {
      label: isEn ? 'DEC-004 appended' : 'DEC-004 adicionada',
      lines: isEn
        ? [
            { type: 'add', text: '### DEC-004 — Collapsible Mobile Menu (44×44px)' },
            { type: 'add', text: '- Decision: collapse the 5 links into an accessible Menu button.' },
          ]
        : [
            { type: 'add', text: '### DEC-004 — Menu Mobile Colapsável (44×44px)' },
            { type: 'add', text: '- Decisão: colapsar os 5 links em botão Menu acessível.' },
          ],
    };
  }

  if (
    path === 'atelier-kova/memory/discoveries.md' &&
    (phase === 'auditing' || phase === 'correcting' || phase === 'completed')
  ) {
    return {
      label: isEn ? 'DISC-002 recorded' : 'DISC-002 registrada',
      lines: isEn
        ? [
            { type: 'add', text: '### DISC-002 — Horizontal Overflow on Mobile (375px)' },
            { type: 'add', text: '- Impact: HIGH severity; requires DEC-004.' },
          ]
        : [
            { type: 'add', text: '### DISC-002 — Overflow Horizontal em Mobile (375px)' },
            { type: 'add', text: '- Impacto: severidade ALTA; requer DEC-004.' },
          ],
    };
  }

  if (path === 'atelier-kova/PROJECT.md' && phase === 'completed') {
    return {
      label: isEn ? 'Acceptance criteria checked' : 'Critérios concluídos',
      lines: isEn
        ? [
            { type: 'remove', text: '- [ ] 375px mobile audit executed and fix verified' },
            { type: 'add', text: '- [x] 375px mobile audit executed and fix verified' },
          ]
        : [
            { type: 'remove', text: '- [ ] Auditoria 375px executada e correção validada' },
            { type: 'add', text: '- [x] Auditoria 375px executada e correção validada' },
          ],
    };
  }

  return null;
}
