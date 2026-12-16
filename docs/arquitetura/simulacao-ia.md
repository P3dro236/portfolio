# Simulação Multiagente (`#demo-stage`)

Voltar para [Índice da Documentação](../README.md).

## Objetivo Arquitetural
A seção `#demo-stage` demonstra visualmente um processo estruturado de engenharia assistida por agentes de IA **de forma 100% local, determinística e transparente** — sem backend, sem chamadas a APIs externas e sem consumo de modelos reais.

## Princípios e Invariantes
- **Disparo estritamente manual:** a simulação nunca inicia sozinha ao rolar a página. O início ocorre somente pelo clique em **Enviar** ou pelo atalho `Ctrl+Enter` em `FloatingPromptBox.tsx`.
- **Prompt somente leitura:** o `<textarea>` de entrada exibe `DEMO_PROMPT` com `readOnly` e `aria-readonly="true"`, deixando claro ao visitante que o roteiro é fixo e o resultado é sempre o mesmo.
- **Fonte única de verdade:** `src/simulation/timeline.ts` e `src/simulation/useSimulationTimeline.ts` dirigem simultaneamente o navegador simulado, o leitor Markdown, a barra dos 4 agentes e o explorador de arquivos.
- **Velocidade fixa (`3x`):** definida por `DEFAULT_SIMULATION_SPEED = 3`, sem alternador de velocidade na barra de controles.

## Máquina de Estados e Timeline (24 Etapas)
- **Fases:** `waiting` → `prompt_sending` (`350ms`) → `prompt_sent` → `html_building` → `css_building` → `auditing` (`375px` com bug intencional de overflow no menu) → `correcting` (correção com diff) → `completed`.
- **Duração:** ~79 segundos na linha do tempo lógica (~26,5 segundos em tempo real na velocidade padrão `3x`), com `writeMs` (escrita progressiva linha a linha) e `holdMs` (pausa proporcional para leitura).
- **4 Agentes simulados:**
  1. `Orchestrator` — coordenação, `PROJECT.md`, `PLAN.md` e registro de execução.
  2. `Architect` — arquitetura, direção de arte e decisões em Markdown.
  3. `Developer` — HTML semântico progressivo, 8 camadas de CSS responsivo e correção mobile.
  4. `Auditor` — inspeção em `375px`, abertura do relatório de auditoria e revalidação.

## Documentos Carregados Sob Demanda (`?raw`)
Os 23 documentos do projeto fictício **Atelier Kova** vivem como arquivos `.md` reais em `src/simulation/docs/atelier-kova/` e são carregados em um chunk assíncrono separado via `src/simulation/rawDocsCatalog.ts` (sem pesar o bundle inicial):
- **6 skills (`skills/<nome>/SKILL.md`):** `planejamento`, `direcao-de-arte`, `html-semantico`, `css-responsivo`, `acessibilidade`, `auditoria-qa`.
- **Planejamento e arquitetura:** `PROJECT.md`, `PLAN.md` (14 seções), `ARCHITECTURE.md`, `TASKS.md`, `DELIVERY_SUMMARY.md`, `tasks/task-001.md`.
- **Papéis dos agentes:** `agents/{orchestrator,architect,developer,auditor}.md`.
- **Memória e auditoria:** `memory/{decisions,discoveries,lessons-learned,project-context}.md`, `artifacts/reports/audit-report.md`, `artifacts/generated-docs/responsive-fix-notes.md`, `logs/execution-history.md`.

## Experiência do Leitor e Transição de Conclusão
- **Durante a execução (`data-layout-mode="split"`):**
  - Desktop (`>= 1024px`): navegador simulado e leitor Markdown lado a lado (~50/50) dentro da altura da tela.
  - Mobile/Tablet (`< 1024px`): abas alternáveis **Site** e **Documentos**.
  - **Auto-follow inteligente (`AgentWorkspacePanel.tsx`):** acompanha automaticamente o trecho recém-escrito destacando o bloco alterado (`markdown-changed-block`); se o usuário rolar o texto ou abrir outro arquivo, pausa o acompanhamento e exibe o botão **Voltar a acompanhar**.
  - **Explorador Windows 11 (`WindowsFileExplorer.tsx`):** recebe `ExplorerSnapshot` tipado e permite navegar na árvore completa de arquivos gerados.
- **Ao concluir (`data-layout-mode="showcase"`):**
  - `DemoStageSection.tsx` executa uma transição **FLIP + `clip-path`** via Web Animations API (`720ms` / `780ms`, `cubic-bezier(0.22, 1, 0.36, 1)`):
    - O site simulado (**Atelier Kova**) expande suavemente para preencher toda a largura útil (`100vw` com padding) e quase toda a altura da viewport.
    - O painel de documentos desliza para abaixo do site e exibe `DELIVERY_SUMMARY.md` com links internos clicáveis para todos os artefatos.

## Site Fictício de Exemplo (`AtelierKovaSite.tsx`)
- Apresenta um escritório fictício de arquitetura com **6 fotografias WebP reais** de licença livre em `public/atelier-kova/` e atribuição em `public/atelier-kova/CREDITS.md`.
- Mantém navegação interna, filtros de projeto, ficha técnica, processo, serviços, validação local de formulário (sem envio) e identificação explícita de projeto fictício.

Ver também: [Visão Geral](./visao-geral.md) · [Build, Testes e Deploy](../operacao/build-testes-deploy.md).
