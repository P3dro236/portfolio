import { useEffect, useState } from 'react';
import type { Locale } from '../i18n/locale';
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

let loadedCatalog: Record<string, string> | null = null;
let loadPromise: Promise<Record<string, string>> | null = null;
const listeners = new Set<() => void>();

export function preloadWorkspaceDocs(): Promise<Record<string, string>> {
  if (loadedCatalog) {
    return Promise.resolve(loadedCatalog);
  }
  if (!loadPromise) {
    loadPromise = import('./rawDocsCatalog').then((mod) => {
      loadedCatalog = mod.RAW_DOCS_CATALOG;
      listeners.forEach((cb) => cb());
      return loadedCatalog;
    });
  }
  return loadPromise;
}

export function isWorkspaceDocsLoaded(): boolean {
  return loadedCatalog !== null;
}

export function useWorkspaceDocsReady(): boolean {
  const [ready, setReady] = useState<boolean>(() => loadedCatalog !== null);

  useEffect(() => {
    if (loadedCatalog !== null) {
      setReady(true);
      return;
    }
    let mounted = true;
    const notify = () => {
      if (mounted && loadedCatalog !== null) {
        setReady(true);
      }
    };
    listeners.add(notify);
    void preloadWorkspaceDocs();
    return () => {
      mounted = false;
      listeners.delete(notify);
    };
  }, []);

  return ready;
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
  if (locale === 'en' && path === 'atelier-kova/DELIVERY_SUMMARY.md') {
    const { phase, stepIndex, htmlStep, cssStep, mobileMenuFixed } = snapshot;
    const statusText =
      phase === 'completed'
        ? 'APPROVED & DELIVERED (T01–T08 completed)'
        : `IN PROGRESS (${phase} · step ${Math.max(0, stepIndex + 1)}/${snapshot.totalSteps})`;

    return `# Executive Delivery Summary — Atelier Kova

- **Delivery status:** \`${statusText}\`
- **Build stages:** Semantic HTML \`${htmlStep}/6\` · Progressive CSS \`${cssStep}/8\`
- **Mobile 375px audit (AUD-001):** ${
      mobileMenuFixed
        ? 'Resolved via 44×44px collapsible drawer (`DEC-004`), `scrollWidth === 375px`.'
        : 'Pending Auditor inspection and remediation.'
    }

## What the 4 Simulated Agents Produced

1. **Orchestrator** decomposed scope in [PLAN.md](atelier-kova/PLAN.md), [PROJECT.md](atelier-kova/PROJECT.md), and [TASKS.md](atelier-kova/TASKS.md).
2. **Architect** specified the 5-link navigation contract, mineral design tokens, and openly licensed WebP photography in [ARCHITECTURE.md](atelier-kova/ARCHITECTURE.md) and [decisions.md](atelier-kova/memory/decisions.md).
3. **Developer** built complete semantic HTML5 first, then applied 8 progressive CSS layers and documented the mobile fix in [responsive-fix-notes.md](atelier-kova/artifacts/generated-docs/responsive-fix-notes.md).
4. **Auditor** caught the 375px header overflow in [audit-report.md](atelier-kova/artifacts/reports/audit-report.md) (\`AUD-001\`), verified the \`44×44px\` menu fix, and logged [lessons-learned.md](atelier-kova/memory/lessons-learned.md).

## Key Workspace Documents

- [PLAN.md](atelier-kova/PLAN.md) — 14-section master implementation plan
- [ARCHITECTURE.md](atelier-kova/ARCHITECTURE.md) — component architecture, tokens & breakpoints
- [audit-report.md](atelier-kova/artifacts/reports/audit-report.md) — AUD-001 reproduction, root cause & diff
- [decisions.md](atelier-kova/memory/decisions.md) — DEC-001 through DEC-004
- [execution-history.md](atelier-kova/logs/execution-history.md) — full step-by-step execution log

> Note: The detailed workspace documents linked above remain in Portuguese (PT-BR) as originally authored inside the simulated \`atelier-kova/\` repository.`;
  }

  if (!loadedCatalog) {
    void preloadWorkspaceDocs();
    return locale === 'en'
      ? `# ${path}\n\nLoading workspace documentation...`
      : `# ${path}\n\nCarregando documentação do workspace...`;
  }

  const rawTemplate = loadedCatalog[path];
  if (!rawTemplate) {
    return locale === 'en'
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

  const quotedPrompt = submittedPrompt
    .split(/\r?\n/)
    .map((line) => (line.trim() === '' ? '>' : `> ${line}`))
    .join('\n');

  const logRows =
    logEntries.length === 0
      ? '| 00:00.0 | Sistema | Aguardando envio | `PROJECT.md` | Prompt pronto | Enviar manualmente |'
      : [
          ...logEntries
            .slice(0, -1)
            .map(
              (e) =>
                `| ${e.timestamp} | ${e.agent} | ${e.action} | \`${e.file}\` | ${e.result} | ${e.nextStep} |`,
            ),
          '[[CHANGED]]',
          (() => {
            const latest = logEntries[logEntries.length - 1];
            return `| ${latest.timestamp} | ${latest.agent} | ${latest.action} | \`${latest.file}\` | ${latest.result} | ${latest.nextStep} |`;
          })(),
          '[[/CHANGED]]',
        ].join('\n');

  const dec004Block = mobileMenuFixed
    ? `\n\n[[CHANGED]]\n### DEC-004 — Menu Mobile Colapsável (44×44px)\n- **Contexto:** Auditoria \`AUD-001\` detectou overflow horizontal dos 5 links no header em \`375px\`.\n- **Decisão:** colapsar lista horizontal em botão \`Menu\` (\`44×44px\`, \`aria-expanded\`) conectado à gaveta vertical.\n- **Consequências:** \`scrollWidth === 375px\` e zero estouro horizontal em smartphones.\n[[/CHANGED]]`
    : '';

  const disc002Block =
    phase === 'auditing' || phase === 'correcting' || phase === 'completed'
      ? `\n\n[[CHANGED]]\n### DISC-002 — Overflow Horizontal em Mobile (375px)\n- **Contexto:** inspeção do Auditor em \`T05\`.\n- **Evidência:** 5 links em linha única (\`white-space: nowrap\`) excedem a largura útil de \`375px\`.\n- **Impacto:** severidade ALTA.\n- **Ação necessária:** aplicar \`DEC-004\`.\n[[/CHANGED]]`
      : '';

  const rendered = applyTemplateTokens(rawTemplate, {
    '{{PHASE}}': phase,
    '{{HTML_STEP}}': String(htmlStep),
    '{{CSS_STEP}}': String(cssStep),
    '{{STEP_NUM}}': String(Math.max(0, stepIndex + 1)),
    '{{TOTAL_STEPS}}': String(snapshot.totalSteps),
    '{{MOBILE_STATUS}}': mobileMenuFixed
      ? 'Corrigido (44×44px)'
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
      ? 'Todas as 8 tarefas em `completed`.'
      : hasStarted
        ? `Execução na fase \`${phase}\` (${stepIndex + 1}/${snapshot.totalSteps}).`
        : 'Aguardando início.',
    '{{AUDITOR_VERDICT}}':
      phase === 'auditing'
        ? 'Falha `AUD-001` detectada em `375px`: overflow horizontal nos 5 links do cabeçalho.'
        : mobileMenuFixed
          ? 'APROVADO PÓS-CORREÇÃO: menu mobile colapsável `44×44px` validado sem overflow.'
          : 'Aguardando conclusão da etapa CSS 8/8 pelo Developer.',
    '{{SUBMITTED_PROMPT}}': quotedPrompt,
    '{{AUDIT_STATUS}}': mobileMenuFixed ? 'APROVADO PÓS-CORREÇÃO' : 'AGUARDANDO CORREÇÃO (T06)',
    '{{AUDIT_VERIFICATION}}': mobileMenuFixed
      ? 'Revalidação em `375px` confirmou `scrollWidth === 375px`, zero overflow horizontal e botão acessível funcional.'
      : 'Entrega bloqueada até correção do Developer.',
    '{{DEC_004_BLOCK}}': dec004Block,
    '{{DISC_002_BLOCK}}': disc002Block,
    '{{LOG_ROWS}}': logRows,
  });

  if (locale === 'en') {
    const notice =
      '> Simulated workspace artifact authored in Portuguese (PT-BR). See [DELIVERY_SUMMARY.md](atelier-kova/DELIVERY_SUMMARY.md) for the English executive summary.\n\n';
    const frontmatterMatch = /^(---\r?\n[\s\S]*?\r?\n---\r?\n?)/.exec(rendered);
    if (frontmatterMatch) {
      return `${frontmatterMatch[1]}\n${notice}${rendered.slice(frontmatterMatch[1].length)}`;
    }
    return `${notice}${rendered}`;
  }
  return rendered;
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
        lines: [
          { type: 'remove', text: '| **T08** | Consolidar entrega | Orchestrator | in_progress |' },
          { type: 'add', text: '| **T08** | Consolidar entrega | Orchestrator | completed |' },
        ],
      };
    }
    if (phase === 'correcting' || mobileMenuFixed) {
      return {
        label: isEn ? 'T06 · Mobile fix' : 'T06 · Correção mobile',
        lines: [
          { type: 'remove', text: '| **T06** | Corrigir overflow dos 5 links | pending |' },
          { type: 'add', text: '| **T06** | Corrigir overflow dos 5 links | completed |' },
        ],
      };
    }
    if (phase === 'auditing') {
      return {
        label: isEn ? 'T05 · 375px Audit' : 'T05 · Auditoria 375px',
        lines: [
          { type: 'remove', text: '| **T04** | Aplicar CSS mineral | in_progress |' },
          { type: 'add', text: '| **T04** | Aplicar CSS mineral | completed |' },
          { type: 'add', text: '| **T05** | Auditar responsividade 375px | in_progress |' },
        ],
      };
    }
    if (phase === 'css_building') {
      return {
        label: `T04 · CSS ${cssStep}/8`,
        lines: [
          { type: 'remove', text: '| **T03** | Construir estrutura HTML | in_progress |' },
          { type: 'add', text: '| **T03** | Construir estrutura HTML | completed |' },
          { type: 'add', text: `| **T04** | Aplicar CSS (${cssStep}/8) | in_progress |` },
        ],
      };
    }
    if (phase === 'html_building') {
      return {
        label: `T03 · HTML ${htmlStep}/6`,
        lines: [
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
        lines: [
          { type: 'remove', text: '- Status: AGUARDANDO CORREÇÃO (T06)' },
          { type: 'add', text: '- Status: APROVADO PÓS-CORREÇÃO' },
        ],
      };
    }
    return {
      label: isEn ? 'Finding AUD-001 logged' : 'Achado AUD-001 registrado',
      lines: [
        { type: 'add', text: '- ID: AUD-001 | Severidade: ALTA' },
        { type: 'add', text: '- Evidência: overflow horizontal em 375px nos 5 links do header' },
      ],
    };
  }

  if (path === 'atelier-kova/memory/decisions.md' && mobileMenuFixed) {
    return {
      label: isEn ? 'DEC-004 appended' : 'DEC-004 adicionada',
      lines: [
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
      lines: [
        { type: 'add', text: '### DISC-002 — Overflow Horizontal em Mobile (375px)' },
        { type: 'add', text: '- Impacto: severidade ALTA; requer DEC-004.' },
      ],
    };
  }

  if (path === 'atelier-kova/PROJECT.md' && phase === 'completed') {
    return {
      label: isEn ? 'Acceptance criteria checked' : 'Critérios concluídos',
      lines: [
        { type: 'remove', text: '- [ ] Auditoria 375px executada e correção validada' },
        { type: 'add', text: '- [x] Auditoria 375px executada e correção validada' },
      ],
    };
  }

  return null;
}
