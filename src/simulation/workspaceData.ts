import type { FileDiff, FileNode, FileStatus, SimulationSnapshot } from './types';

export const DEMO_PROMPT = `Crie um website institucional moderno para o Atelier Kova, um estúdio fictício de arquitetura contemporânea e design de interiores em São Paulo.

Objetivo e Público:
Transmitir rigor construtivo, minimalismo editorial e clareza para clientes residenciais e culturais.

Identidade Visual e Estrutura Funcional:
- Paleta neutra mineral (off-white alabastro, carvão, cinza e acento discreto), tipografia editorial e espaço negativo.
- Seções: 1) Header com navegação responsiva; 2) Hero com manifesto e placa arquitetônica; 3) Projetos selecionados; 4) Estúdio institucional; 5) Serviços; 6) Contato com CTA; 7) Footer.

Requisitos Técnicos e Processo Agêntico:
- HTML semântico progressivo antes da estilização CSS gradual, componentes reutilizáveis, acessibilidade (WCAG, alvos >= 44px) e responsividade em desktop e mobile.
- Divida o trabalho entre Orchestrator, Architect, Developer e Auditor, mantendo documentação Markdown persistente (PROJECT.md, ARCHITECTURE.md, TASKS.md, memória, decisões ADR, relatório de auditoria e logs).
- Ao finalizar o CSS, execute auditoria responsiva, registre evidências, corrija falhas e valide novamente.`;

export const WORKSPACE_TREE: FileNode[] = [
  {
    path: 'atelier-kova',
    name: 'atelier-kova',
    type: 'folder',
    children: [
      { path: 'atelier-kova/PROJECT.md', name: 'PROJECT.md', type: 'file' },
      { path: 'atelier-kova/ARCHITECTURE.md', name: 'ARCHITECTURE.md', type: 'file' },
      { path: 'atelier-kova/TASKS.md', name: 'TASKS.md', type: 'file' },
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
          { path: 'atelier-kova/memory/project-context.md', name: 'project-context.md', type: 'file' },
          { path: 'atelier-kova/memory/decisions.md', name: 'decisions.md', type: 'file' },
          { path: 'atelier-kova/memory/discoveries.md', name: 'discoveries.md', type: 'file' },
          { path: 'atelier-kova/memory/lessons-learned.md', name: 'lessons-learned.md', type: 'file' },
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

// Progressive creation: initially only agent definitions exist; project docs are created during the timeline.
export const INITIAL_FILE_STATUSES: Record<string, FileStatus> = {
  'atelier-kova/PROJECT.md': 'hidden',
  'atelier-kova/ARCHITECTURE.md': 'hidden',
  'atelier-kova/TASKS.md': 'hidden',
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
  'atelier-kova/PROJECT.md': 'Orchestrator',
  'atelier-kova/ARCHITECTURE.md': 'Architect',
  'atelier-kova/TASKS.md': 'Orchestrator',
  'atelier-kova/agents/orchestrator.md': 'Orchestrator',
  'atelier-kova/agents/architect.md': 'Architect',
  'atelier-kova/agents/developer.md': 'Developer',
  'atelier-kova/agents/auditor.md': 'Auditor',
  'atelier-kova/memory/project-context.md': 'Architect',
  'atelier-kova/memory/decisions.md': 'Architect / Developer',
  'atelier-kova/memory/discoveries.md': 'Developer / Auditor',
  'atelier-kova/memory/lessons-learned.md': 'Developer',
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

export function getFileContent(path: string, snapshot: SimulationSnapshot): string {
  const { phase, stepIndex, htmlStep, cssStep, mobileMenuFixed, logEntries, submittedPrompt } =
    snapshot;
  const hasStarted = stepIndex >= 0;
  const t01Done = stepIndex >= 1;
  const t02Done = stepIndex >= 2;
  const t03Done = htmlStep >= 6;
  const t04Done = cssStep >= 8;
  const t05Done = phase === 'correcting' || phase === 'completed';
  const t06Done =
    (mobileMenuFixed && phase === 'completed') ||
    (phase === 'correcting' && snapshot.auditAlert?.agent === 'Auditor');
  const t06Active = phase === 'correcting' && snapshot.auditAlert?.agent === 'Developer';
  const t07Done = phase === 'completed';

  const simNote =
    '> Nota: documento preparado para demonstração simulada de fluxo agêntico local.\n\n';

  switch (path) {
    case 'atelier-kova/PROJECT.md':
      return `${simNote}# PROJECT.md — Atelier Kova

## Visão Geral e Objetivo
Construir o website institucional do **Atelier Kova**, estúdio de arquitetura contemporânea e design de interiores em São Paulo, demonstrando uma engenharia assistida por agentes com documentação viva e construção progressiva.

## Público-Alvo e Escopo Funcional
- **Público:** clientes residenciais e institucionais buscando projetos autorais.
- **Seções Planejadas (7):** Header responsivo, Hero com manifesto, Projetos Selecionados, Estúdio, Serviços, Contato CTA e Footer.

## Critérios de Aceitação
- [x] Interpretação inicial registrada pelo Orchestrator
- [${t02Done ? 'x' : ' '}] Arquitetura e tokens definidos em [ARCHITECTURE.md](atelier-kova/ARCHITECTURE.md)
- [${t03Done ? 'x' : ' '}] Estrutura HTML semântica completa antes do CSS
- [${t04Done ? 'x' : ' '}] Estilização CSS editorial aplicada progressivamente
- [${t06Done ? 'x' : ' '}] Auditoria 375px executada e correção validada em [audit-report.md](atelier-kova/artifacts/reports/audit-report.md)

[[CHANGED]]
## Estado Atual Consolidado
- **Fase:** \`${phase}\`
- **HTML:** ${htmlStep}/6 blocos | **CSS:** ${cssStep}/8 camadas
- **Menu Mobile:** ${mobileMenuFixed ? 'Corrigido (44×44px)' : 'Aguardando auditoria/correção'}
[[/CHANGED]]`;

    case 'atelier-kova/ARCHITECTURE.md':
      return `${simNote}# ARCHITECTURE.md — Arquitetura da Aplicação

## Estrutura e Hierarquia das Seções
1. **Header (\`.kova-header\`)**: logotipo \`ATELIER KOVA\` e navegação (\`Projetos\`, \`Estúdio\`, \`Serviços\`, \`Contato\`).
2. **Hero Editorial (\`.kova-hero\`)**: grade assimétrica \`1.1fr 0.9fr\` com manifesto e placa brutalista.
3. **Projetos Selecionados (\`.kova-band-alt\`)**: grade de 3 obras com fichas técnicas.
4. **Estúdio & Serviços**: métricas em alinhamento tabular + 3 pilares de atuação (\`Arquitetura Residencial\`, \`Design de Interiores\`, \`Coordenação BIM\`).
5. **Contato CTA & Footer**: chamada para agendamento e rodapé institucional em carvão.

## Organização de CSS Progressivo
\`\`\`css
.raw-html-preview               /* Etapa HTML: sem estilização moderna */
  .css-typography               /* 1/8: Escala editorial serif/sans */
  .css-colors                   /* 2/8: Alabastro, Carvão e Umber */
  .css-spacing                  /* 3/8: Respiro e ritmo vertical */
  .css-layout                   /* 4/8: Container 960px e CSS Grid */
  .css-backgrounds              /* 5/8: Superfícies minerais */
  .css-images                   /* 6/8: Placas arquitetônicas SVG */
  .css-buttons                  /* 7/8: Botões e bordas 1px */
  .css-polish                   /* 8/8: Refinamento e estados */
\`\`\`

## Design Tokens
| Token | Valor | Aplicação |
| :--- | :--- | :--- |
| Alabastro | \`#F7F5F0\` | Fundo principal |
| Mineral | \`#EEEBE3\` | Faixas alternadas |
| Carvão | \`#1A1A18\` | Tipografia e footer |
| Umber | \`#8B5E3C\` | Sobretítulos e foco |

Ver decisões em [decisions.md](atelier-kova/memory/decisions.md) e plano em [TASKS.md](atelier-kova/TASKS.md).`;

    case 'atelier-kova/TASKS.md':
      return `${simNote}# TASKS.md — Plano de Execução Coordenado

| ID | Descrição | Responsável | Dep. | Prioridade | Status | Resultado Esperado |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **T01** | Interpretar requisitos e criar contexto | Orchestrator | — | Alta | ${taskStatusLabel(t01Done, phase === 'prompt_sent' && stepIndex <= 1)} | [PROJECT.md](atelier-kova/PROJECT.md) e [task-001.md](atelier-kova/tasks/task-001.md) criados |
| **T02** | Definir arquitetura, tokens e ADRs | Architect | T01 | Alta | ${taskStatusLabel(t02Done, phase === 'prompt_sent' && stepIndex === 2)} | [ARCHITECTURE.md](atelier-kova/ARCHITECTURE.md) e \`DEC-001\`–\`DEC-003\` |
| **T03** | Construir estrutura HTML semântica | Developer | T02 | Alta | ${taskStatusLabel(t03Done, phase === 'html_building')} | DOM completo (${htmlStep}/6) |
| **T04** | Aplicar CSS editorial progressivo | Developer | T03 | Alta | ${taskStatusLabel(t04Done, phase === 'css_building')} | Camadas visuais (${cssStep}/8) |
| **T05** | Auditar responsividade em 375px | Auditor | T04 | Crítica | ${taskStatusLabel(t05Done, phase === 'auditing')} | [audit-report.md](atelier-kova/artifacts/reports/audit-report.md) emitido |
| **T06** | Corrigir overflow do menu mobile | Developer | T05 | Crítica | ${taskStatusLabel(t06Done, t06Active)} | Botão \`44×44px\` sem estouro |
| **T07** | Validar entrega e consolidar logs | Orchestrator | T06 | Alta | ${taskStatusLabel(t07Done, phase === 'completed')} | Auditoria aprovada e [execution-history.md](atelier-kova/logs/execution-history.md) fechado |

[[CHANGED]]
**Status do Plano:** ${t07Done ? 'Todas as 7 tarefas em `completed`.' : hasStarted ? `Execução na fase \`${phase}\` (${stepIndex + 1}/${snapshot.totalSteps}).` : 'Aguardando início.'}
[[/CHANGED]]`;

    case 'atelier-kova/agents/orchestrator.md':
      return `${simNote}# Agente: Orchestrator

## Identidade e Responsabilidades
Coordena o ciclo completo entre Architect, Developer e Auditor, mantendo a coerência entre [PROJECT.md](atelier-kova/PROJECT.md), [TASKS.md](atelier-kova/TASKS.md) e [execution-history.md](atelier-kova/logs/execution-history.md).

## Documentos Consultados e Atualizados
- **Cria/Atualiza:** \`PROJECT.md\`, \`TASKS.md\`, \`tasks/task-001.md\`, \`logs/execution-history.md\`.
- **Regras de Handoff:**
  - Libera o Architect apenas após decompor \`T01–T07\`.
  - Bloqueia consolidação \`T07\` enquanto \`AUD-001\` estiver pendente.`;

    case 'atelier-kova/agents/architect.md':
      return `${simNote}# Agente: Architect

## Identidade e Responsabilidades
Estrutura a solução visual e semântica antes do código, consultando [PROJECT.md](atelier-kova/PROJECT.md) e produzindo [ARCHITECTURE.md](atelier-kova/ARCHITECTURE.md), [project-context.md](atelier-kova/memory/project-context.md) e [decisions.md](atelier-kova/memory/decisions.md).

## Handoff para o Developer
- Entregáveis: grade responsiva, 7 seções funcionais, tokens minerais e regra estrita de HTML antes do CSS (\`DEC-001\`).`;

    case 'atelier-kova/agents/developer.md':
      return `${simNote}# Agente: Developer

## Contexto Consultado
Lê [ARCHITECTURE.md](atelier-kova/ARCHITECTURE.md), [TASKS.md](atelier-kova/TASKS.md) e [task-001.md](atelier-kova/tasks/task-001.md) antes de iniciar a implementação.

## Checklist de Execução
- [${t03Done ? 'x' : htmlStep > 0 ? '~' : ' '}] HTML semântico progressivo (${htmlStep}/6)
- [${t04Done ? 'x' : cssStep > 0 ? '~' : ' '}] CSS editorial progressivo (${cssStep}/8)
- [${mobileMenuFixed ? 'x' : ' '}] Correção mobile (\`DEC-004\`) aplicada após \`AUD-001\``;

    case 'atelier-kova/agents/auditor.md':
      return `${simNote}# Agente: Auditor

## Escopo e Critérios
Inspeciona responsividade (\`1280px\` e \`375px\`), acessibilidade (alvos \`>= 44px\`), integridade semântica e contraste, registrando achados em [audit-report.md](atelier-kova/artifacts/reports/audit-report.md) e [discoveries.md](atelier-kova/memory/discoveries.md).

[[CHANGED]]
## Parecer Atual
${
  phase === 'auditing'
    ? 'Falha `AUD-001` detectada em `375px`: overflow horizontal no cabeçalho.'
    : mobileMenuFixed
      ? 'APROVADO PÓS-CORREÇÃO: menu mobile colapsável `44×44px` validado sem overflow.'
      : 'Aguardando conclusão da etapa CSS 8/8 pelo Developer.'
}
[[/CHANGED]]`;

    case 'atelier-kova/memory/project-context.md':
      return `${simNote}# Contexto Persistente do Projeto

- **Estúdio:** Atelier Kova (Arquitetura Contemporânea e Interiores, São Paulo)
- **Direção Visual:** Minimalismo editorial (\`#F7F5F0\` / \`#1A1A18\` / \`#8B5E3C\`)
- **Invariantes:**
  - HTML semântico completo antes do CSS (\`DEC-001\`).
  - Placas SVG locais sem dependências externas (\`DEC-002\`).
  - Alvos táteis móveis \`>= 44px\` (\`DEC-004\`).`;

    case 'atelier-kova/memory/decisions.md':
      return `${simNote}# Decisões Técnicas (ADRs)

### DEC-001 — Separação Estrita entre HTML e CSS
- **Contexto:** necessidade de comprovar evolução progressiva.
- **Decisão:** montar 6 blocos HTML puros antes de aplicar camadas CSS.
- **Consequências:** exige classe base \`.raw-html-preview\`.

### DEC-002 — Placas Arquitetônicas Vetoriais Locais
- **Contexto:** ambiente de simulação local sem CDNs externos.
- **Decisão:** renderizar placas SVG embarcadas para Hero e projetos.

### DEC-003 — Paleta Mineral Editorial
- **Contexto:** reforçar identidade de estúdio arquitetônico contemporâneo.
- **Decisão:** adotar Alabastro, Carvão e Umber com tipografia serifada nos títulos.${
        mobileMenuFixed
          ? `\n\n[[CHANGED]]\n### DEC-004 — Menu Mobile Colapsável (44×44px)\n- **Contexto:** Auditoria \`AUD-001\` detectou overflow horizontal no header em \`375px\`.\n- **Decisão:** colapsar links horizontais em botão \`Menu\` (\`44×44px\`, \`aria-expanded\`) com painel vertical.\n- **Consequências:** zero estouro horizontal em smartphones.\n[[/CHANGED]]`
          : ''
      }`;

    case 'atelier-kova/memory/discoveries.md':
      return `${simNote}# Descobertas Durante a Execução

### DISC-001 — Comportamento Desktop (1280px)
- **Evidência:** em \`1280px\`, os 4 links de navegação cabem confortavelmente ao lado da marca \`ATELIER KOVA\`.
- **Ação:** validar comportamento equivalente em \`375px\`.${
        phase === 'auditing' || phase === 'correcting' || phase === 'completed'
          ? `\n\n[[CHANGED]]\n### DISC-002 — Overflow Horizontal em Mobile (375px)\n- **Contexto:** inspeção do Auditor em \`T05\`.\n- **Evidência:** 4 links em linha única (\`white-space: nowrap\`) excedem a largura útil de \`375px\`.\n- **Impacto:** severidade ALTA.\n- **Ação necessária:** aplicar \`DEC-004\`.\n[[/CHANGED]]`
          : ''
      }`;

    case 'atelier-kova/memory/lessons-learned.md':
      return `${simNote}# Lições Aprendidas

## Problema Pontual Resolvido
- Overflow no menu \`375px\` (\`AUD-001\`) corrigido com colapso explícito para botão \`44×44px\`.

## Recomendações Duráveis
1. Validar breakpoints \`375px\` antes de encerrar qualquer tarefa de CSS.
2. Manter documentação Markdown sincronizada com as decisões arquiteturais.`;

    case 'atelier-kova/tasks/task-001.md': {
      const quotedPrompt = submittedPrompt
        .split(/\r?\n/)
        .map((line) => (line.trim() === '' ? '>' : `> ${line}`))
        .join('\n');
      return `${simNote}# TASK-001 — Website Institucional Atelier Kova

## Prompt Recebido do Visitante
${quotedPrompt}

## Plano e Critérios de Aceite
- [${t02Done ? 'x' : ' '}] Arquitetura e 7 seções definidas
- [${t03Done ? 'x' : ' '}] HTML semântico progressivo (6/6)
- [${t04Done ? 'x' : ' '}] CSS editorial progressivo (8/8)
- [${t06Done ? 'x' : ' '}] Auditoria 375px e correção validadas

[[CHANGED]]
## Status Atual
- **Fase:** \`${phase}\` | **Etapa:** ${Math.max(0, stepIndex + 1)}/${snapshot.totalSteps}
[[/CHANGED]]`;
    }

    case 'atelier-kova/artifacts/reports/audit-report.md':
      return `${simNote}# Relatório Técnico de Auditoria — AUD-001

## Resumo Executivo
Auditoria independente conduzida pelo **Auditor** sobre a build \`CSS 8/8\` em \`1280px\` e \`375px\`.

## Achado Registrado
- **ID:** \`AUD-001\` | **Severidade:** ALTA
- **Critério Afetado:** Responsividade Mobile e Alvo Tátil (\`>= 44px\`)
- **Evidência:** em \`375px\`, os 4 links de navegação permanecem em linha única no cabeçalho, causando overflow horizontal.
- **Recomendação:** ocultar lista horizontal em \`375px\` e renderizar botão \`Menu\` (\`44×44px\`) com lista vertical.

[[CHANGED]]
## Resultado Pós-Correção
- **Status:** ${mobileMenuFixed ? 'APROVADO PÓS-CORREÇÃO' : 'AGUARDANDO CORREÇÃO (T06)'}
- **Verificação:** ${
        mobileMenuFixed
          ? 'Revalidação em `375px` confirmou zero overflow horizontal e botão acessível funcional.'
          : 'Entrega bloqueada até correção do Developer.'
      }
[[/CHANGED]]`;

    case 'atelier-kova/artifacts/generated-docs/responsive-fix-notes.md':
      return `${simNote}# Notas da Correção Responsiva (T06)

## Alteração Aplicada
Substituição dos links horizontais em \`375px\` por botão \`Menu\` (\`44×44px\`, \`aria-expanded\`) conectado a drawer vertical.

\`\`\`tsx
<button
  type="button"
  aria-expanded={mobileMenuOpen}
  aria-label="Alternar menu móvel"
  style={{ minHeight: '44px', minWidth: '44px' }}
>
  Menu
</button>
\`\`\`

## Resultado
- Zero overflow em \`375px\`; aprovado pelo Auditor.`;

    case 'atelier-kova/logs/execution-history.md': {
      const tableHeader = `${simNote}# Histórico Cronológico de Execução

| Timestamp | Agente | Ação | Arquivo Afetado | Resultado | Próxima Etapa |
| :--- | :--- | :--- | :--- | :--- | :--- |`;

      if (logEntries.length === 0) {
        return `${tableHeader}
| 00:00.0 | Sistema | Aguardando envio | \`PROJECT.md\` | Prompt pronto | Enviar manualmente |`;
      }

      const previousRows = logEntries.slice(0, -1).map(
        (e) => `| ${e.timestamp} | ${e.agent} | ${e.action} | \`${e.file}\` | ${e.result} | ${e.nextStep} |`,
      );
      const latest = logEntries[logEntries.length - 1];
      const latestRow = `| ${latest.timestamp} | ${latest.agent} | ${latest.action} | \`${latest.file}\` | ${latest.result} | ${latest.nextStep} |`;

      return `${tableHeader}
${previousRows.join('\n')}${previousRows.length > 0 ? '\n' : ''}[[CHANGED]]
${latestRow}
[[/CHANGED]]`;
    }

    default:
      return `${simNote}# ${path}\n\nArquivo Markdown do workspace simulado.`;
  }
}

export function getFileDiff(path: string, snapshot: SimulationSnapshot): FileDiff | null {
  const { phase, stepIndex, htmlStep, cssStep, mobileMenuFixed } = snapshot;
  if (stepIndex < 0) return null;

  if (path === 'atelier-kova/TASKS.md') {
    if (phase === 'completed') {
      return {
        label: 'T07 · Consolidação final',
        lines: [
          { type: 'remove', text: '| **T07** | Validar entrega | Orchestrator | in_progress |' },
          { type: 'add', text: '| **T07** | Validar entrega | Orchestrator | completed |' },
        ],
      };
    }
    if (phase === 'correcting' || mobileMenuFixed) {
      return {
        label: 'T06 · Correção mobile',
        lines: [
          { type: 'remove', text: '| **T06** | Corrigir overflow do menu mobile | pending |' },
          { type: 'add', text: '| **T06** | Corrigir overflow do menu mobile | completed |' },
        ],
      };
    }
    if (phase === 'auditing') {
      return {
        label: 'T05 · Auditoria 375px',
        lines: [
          { type: 'remove', text: '| **T04** | Aplicar CSS editorial | in_progress |' },
          { type: 'add', text: '| **T04** | Aplicar CSS editorial | completed |' },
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
        label: 'Revalidação pós-correção',
        lines: [
          { type: 'remove', text: '- Status: AGUARDANDO CORREÇÃO (T06)' },
          { type: 'add', text: '- Status: APROVADO PÓS-CORREÇÃO' },
        ],
      };
    }
    return {
      label: 'Achado AUD-001 registrado',
      lines: [
        { type: 'add', text: '- ID: AUD-001 | Severidade: ALTA' },
        { type: 'add', text: '- Evidência: overflow horizontal em 375px no cabeçalho' },
      ],
    };
  }

  if (path === 'atelier-kova/memory/decisions.md' && mobileMenuFixed) {
    return {
      label: 'DEC-004 adicionada',
      lines: [
        { type: 'add', text: '### DEC-004 — Menu Mobile Colapsável (44×44px)' },
        { type: 'add', text: '- Decisão: colapsar links em botão Menu acessível.' },
      ],
    };
  }

  if (
    path === 'atelier-kova/memory/discoveries.md' &&
    (phase === 'auditing' || phase === 'correcting' || phase === 'completed')
  ) {
    return {
      label: 'DISC-002 registrada',
      lines: [
        { type: 'add', text: '### DISC-002 — Overflow Horizontal em Mobile (375px)' },
        { type: 'add', text: '- Impacto: severidade ALTA; requer DEC-004.' },
      ],
    };
  }

  if (path === 'atelier-kova/PROJECT.md' && phase === 'completed') {
    return {
      label: 'Critérios concluídos',
      lines: [
        { type: 'remove', text: '- [ ] Auditoria 375px executada e correção validada' },
        { type: 'add', text: '- [x] Auditoria 375px executada e correção validada' },
      ],
    };
  }

  return null;
}
