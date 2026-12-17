# Branch Atual: `feat/i18n-ai-demo-docs`

## Objetivo
Traduzir integralmente para inglês (`EN`) todos os 23 documentos Markdown pré-existentes e gerados durante a simulação do agente de IA mock (`src/simulation/docs-en/atelier-kova/**/*.md`), além dos tokens dinâmicos, diffs inline e entradas de log de `execution-history.md`, preservando exatamente o mesmo fluxo, lógica, timeline de 24 etapas, paths internos e lazy loading por idioma.

## O que esta branch faz
1. Cria `src/simulation/docs-en/atelier-kova/**/*.md` com tradução completa e idiomática de todos os 23 arquivos (6 skills com frontmatter YAML intacto, `PLAN.md`, `PROJECT.md`, `ARCHITECTURE.md`, `TASKS.md`, `DELIVERY_SUMMARY.md`, 4 agentes, 4 arquivos de memória, `task-001.md`, `audit-report.md`, `responsive-fix-notes.md` e `execution-history.md`).
2. Cria `src/simulation/rawDocsCatalogEn.ts` carregado sob demanda (`import('./rawDocsCatalogEn')`) apenas quando `locale === 'en'`, mantendo o bundle inicial leve.
3. Atualiza `src/simulation/workspaceData.ts`, `src/simulation/demoLocale.ts`, `src/simulation/useSimulationTimeline.ts`, `AgentWorkspacePanel.tsx` e `WindowsFileExplorer.tsx` para cachear catálogos por idioma e localizar todos os tokens dinâmicos, diffs e entradas de `execution-history.md`.
4. Atualiza os testes em `src/i18n/i18n.test.tsx` e `src/simulation/timeline.test.ts` garantindo paridade de chaves e zero vazamento de português em modo EN.

> **Lembrete:** remover esta pasta `docs/actual-branch/` antes do merge na `main` (Regra Permanente 2).
