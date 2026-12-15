# Contexto Mestre e Handoff para Orquestração — Portfólio & Plataforma Agêntica (`Aether Studio`)

> **Finalidade deste documento:** Fornecer ao **Claude (atuando como Orquestrador)** todo o contexto técnico, histórico evolutivo completo dos chats, arquitetura atual, estado real dos arquivos, pendências imediatas e o currículo completo do autor (**Pedro Henrique Gonçalves**), para que a continuidade do projeto ocorra de imediato sem perda de memória.

---

## 1. Resumo Executivo Imediato (TL;DR para o Orquestrador)

- **Repositório local:** `c:\Users\pedro\Desktop\Portfolio` (Remote: `https://github.com/P3dro236/portfolio.git`, branch `main`).
- **O que é o projeto:** Um portfólio interativo de engenharia frontend em **React 19 + TypeScript + Vite + Tailwind CSS v4** cujo destaque principal é uma **simulação pré-programada, 100% local e determinística** (sem chamadas reais de IA, APIs externas ou backend) que demonstra quatro agentes especializados (**Orchestrator → Architect → Developer → Auditor**) construindo um website institucional fictício (*Atelier Kova*) enquanto criam, consultam, auditam e atualizam documentação **Markdown** persistente em sincronia.
- **Estado atual do código (`v0.4` em andamento no working tree — sem commit Git ainda):**
  - **Validado com sucesso:** `npm run typecheck`, `npm run lint`, `npm run test` (**8 arquivos, 20 testes passando**) e `npm run build` (`vite build` em `1.14s`).
  - **Interrompido pelo usuário antes de concluir:** a verificação visual multi-viewport da `v0.4` (`1920x1080`, `1440x900`, `768x1024`, `390x844`), o Code Review independente da `v0.4` e a atualização das notas do Obsidian para a `v0.4`.
  - **Gap importante de conteúdo recém-identificado:** Na `v0.4`, os cards de `ProjectsSection.tsx` foram criados apenas com os módulos internos deste próprio protótipo (*Aether Studio*, *Atelier Kova*, *Project Memory Engine*), pois o currículo completo ainda não havia sido lido. Agora que o currículo está anexado abaixo, o Orquestrador deve alinhar `ProjectsSection.tsx`, `TechConstellationSection.tsx` e `AboutSection.tsx` aos projetos reais de Pedro (`PaulaM_Portifolio`, `ChatBot-Tarefas`, `MG Control / Tonebase`, `blocoDeNotasVivo`) e à sua formação/experiência real.

---

## 2. Quem é o Autor (Currículo e Base de Contexto Pessoal)

*Fontes verificadas: `C:\Users\pedro\Downloads\CURRICULO_ATS.pdf` e `C:\Users\pedro\Downloads\Mobile Devices\curriculo_pleno.pdf`.*

### Dados Pessoais e Links
- **Nome:** Pedro Henrique Gonçalves
- **Título-alvo:** Desenvolvedor Front-end Júnior | Estágio em Desenvolvimento Web
- **Localização:** Uberaba, MG — Brasil
- **Contato:** `+55 (34) 99158-3447` | `pedrohq236@gmail.com`
- **LinkedIn:** `linkedin.com/in/pedrogoncalves-dev`
- **GitHub:** `github.com/P3dro236`

### Resumo Profissional
Estudante de **Análise e Desenvolvimento de Sistemas (ADS)** na Uniube (2º semestre) e **Jovem Aprendiz em Suporte de TI**. Desenvolve interfaces web com **JavaScript (ES6+), HTML5, CSS3, Tailwind CSS, Bootstrap 5 e React**, com prática em **Node.js, APIs REST e PostgreSQL**, além de **inglês avançado (C1)**.

### Competências Técnicas Reais
- **Front-end:** JavaScript (ES6+), HTML5, CSS3, Tailwind CSS, Bootstrap 5, React (Vite)
- **Back-end e Banco:** Node.js, Express, APIs REST (JSON/HTTP), PostgreSQL (SQL básico e CRUD)
- **Ferramentas e Deploy:** Git, GitHub, curl, Chrome DevTools, testes E2E, Vercel, VPS Linux/SSH, IA Agêntica (Antigravity, Claude)
- **Em estudo / Noções:** TypeScript, Docker (containers e Docker Compose local)
- **Idiomas:** Português (Nativo) | Inglês Avançado (C1 — leitura técnica, escuta e conversação fluida, sem certificação formal)

### Projetos Técnicos Reais do Autor
1. **PaulaM_Portifolio** — *React 19, Vite, Tailwind CSS v4, Acessibilidade, E2E (CDP)*
   - URL: `paulamiotto.vercel.app` | Repo: `github.com/P3dro236/PaulaM_Portifolio`
   - Portfólio editorial responsivo desenvolvido para uma cliente real de moda (**Paula Miotto**), publicado na Vercel e em uso ativo em produção.
   - Componentes reutilizáveis e acessibilidade (`focus trap`, `prefers-reduced-motion`), validados com **138 testes E2E via Chrome DevTools**.
2. **ChatBot-Tarefas** — *Node.js (ESM), Express v5, PostgreSQL, Zod, Gemini API, WhatsApp*
   - Repo: `github.com/P3dro236/ChatBot-Tarefas`
   - Chatbot para WhatsApp e API REST desenvolvidos individualmente para organizar tarefas universitárias em ambiente local, sem deploy externo.
   - Integração WhatsApp + Google Gemini API com Structured Outputs e fallback de modelos; PostgreSQL com queries parametrizadas, transações, campos `NOT NULL` e **5 suítes em `node --test`**.
3. **MG Control / Tonebase** — *Produto Web/Desktop · VPS Linux, SSH, Fluxo com IA Agêntica*
   - URL: `tonebase.tech`
   - Plataforma para a pedaleira **NUX MG-300** concebida e lançada em produção em 12/2026 (ainda sem usuários ativos), organizando monorepo, testes no hardware físico e suítes com IA agêntica.
   - Configuração de VPS Linux via SSH, segurança com TOTP, portal administrativo restrito e fluxo de build/deploy para staging e produção com aprovação controlada e notificações no painel.
4. **blocoDeNotasVivo** *(desenvolvido na experiência profissional na Vivo)*
   - Aplicativo desktop em **Electron, JavaScript, HTML5, CSS3, Bootstrap 5, jQuery e API ViaCEP** para validar CPF, CEP, IMEI, ICCID e EID antes do lançamento no SAP, adotado por cerca de 5 colegas e mantido em uso após sua saída.

### Experiência Profissional
- **Jovem Aprendiz — Help Desk / Suporte de TI** (`10/2026 – Atual`) — *Uniube (Uberaba, MG)*
  - Atendimento de chamados de TI em equipe pelo sistema interno, montagem e limpeza preventiva de computadores, configuração de ambiente Windows e apoio básico em switches.
- **Consultor de Vendas (CLT)** (`02/2025 – 04/2026`) — *Vivo / Revendedor Autorizado CenterCell (Uberaba, MG)*
  - Desenvolvimento do app desktop `blocoDeNotasVivo` usado pela equipe.
  - Operação do SAP como referência técnica da loja, superação de metas sazonais (`R$ 170 mil` em celulares sobre meta de `R$ 100 mil`, `+70%`) e atendimentos em inglês.
- **Vendedor (CLT)** (`09/2023 – 08/2024`) — *World Tennis Classic (Uberaba, MG)*
  - Vendas consultivas em equipe com sistema de PDV e estoque; nos freelances de 12/2024 e 12/2025 alcançou `R$ 100 mil` sobre meta de `R$ 80 mil` em 12/2024 (`+25%`).

### Formação Acadêmica
- **Tecnólogo em Análise e Desenvolvimento de Sistemas (ADS)** (`02/2026 – Previsão: 06/2028`) — *Uniube – Universidade de Uberaba*, 2º semestre, Presencial (Noturno), carga total do currículo pleno de **2.505 horas** (incluindo Algoritmos e Estruturas de Dados I/II, Aplicações para Internet, Programação Avançada para Internet, Engenharia de Software, Interface Homem-Máquina, Banco de Dados I/II, POO, Machine Learning, Sistemas Distribuídos e Projetos Integrados I/II).

---

## 3. Histórico Completo da Conversa e Evolução do Projeto

Todas as decisões e alterações ocorreram nesta sequência cronológica de 6 blocos principais:

### Turno 1 — v0.1.0: Protótipo Inicial da Plataforma Agêntica
- **Solicitação original:** Criar um protótipo visual e interativo local (sem chamadas reais de IA/APIs) com demonstração disparada pelo scroll após 3s consecutivos (`IntersectionObserver`), caixa flutuante de prompt, navegador simulado evoluindo de página branca → HTML progressivo → CSS progressivo → auditoria e correção responsiva (`Atelier Kova`), e janela estilo Windows 11 File Explorer com arquivos Markdown dinâmicos, além de documentação no Obsidian.
- **Implementação:**
  - Scaffold completo com Vite + React 19 + TypeScript + Tailwind CSS v4 + Vitest + ESLint.
  - Lógica pura em `src/simulation/` e componentes em `src/components/`, com placas arquitetônicas SVG locais (`ArchitectureMedia.tsx`) e classes cumulativas `.raw-html-preview` + `.css-*`.
  - Layout inicial em 12 colunas (`7/12` Browser + `5/12` Windows File Explorer).
  - Verificação no navegador (`1440x900` e `390x844`), 7 testes passando e Code Review independente (`APROVADO COM RESSALVAS`, 0 críticos/altos) com correção dos 2 achados médios e 3 baixos.
  - Criado índice no Obsidian (`C:\Users\pedro\Documents\Obsidian Vault\Portfolio\00 - MOC Portfolio.md` + 11 notas em `Agentic-Portfolio/`).

### Turno 2 — v0.2.0: Refinamento Visual, Composer Gemini e Fluxo Manual
- **Problemas apontados pelo usuário:** O Explorer consumia `5/12` da tela permanentemente, o envio automático de 3s tirava o controle do visitante, o prompt parecia um card com barra de progresso em vez de um composer moderno de IA, e os arquivos Markdown estavam curtos.
- **Implementação:**
  - Inspecionada referência HTML do Google Gemini (`C:\Users\pedro\Downloads\Google Gemini (15_12_2026 00：36：57).html`) e criado composer amplo e arredondado (`rounded-[28px]`) em `FloatingPromptBox.tsx`.
  - Removido o timer de 3s; `IntersectionObserver` passou apenas a sinalizar `waiting → prompt_ready`, exigindo clique manual no botão enviar (disparo único).
  - Após o envio, o composer desaparece e o `SimulatedBrowser` expande para dominar toda a largura (`max-w-[1640px]`).
  - `WindowsFileExplorer` foi minimizado por padrão para um botão launcher (`workspace-launcher`) que abre um diálogo modal flutuante Windows 11 (`740×560`), exibindo conteúdo somente ao clicar em um arquivo.
  - Reconstruídos os 15 arquivos Markdown com profundidade (tabela `T01–T07`, ADRs `DEC-001–DEC-004`, descobertas `DISC-001–DISC-002`, relatório `AUD-001`, tabela cronológica de logs) e criado `MarkdownRenderer.tsx` seguro (sem `dangerouslySetInnerHTML`) com destaques `[[CHANGED]]`.
  - 14 testes passando, browser check e Code Review (`APROVADO COM RESSALVAS`, remediados `aria-disabled` nos botões visuais do composer, remoção de índice mágico `17`, colapso manual de pastas e gerenciamento de foco no modal).

### Turno 3 — Ajuste de Velocidade
- **Solicitação:** *"Aumente a velocidade de construcao do site"*.
- **Alteração:** Redução de ~`21.0s` para ~`10.7s` (`SEND_ANIMATION_MS` de `550ms` para `350ms`; etapas de build ajustadas para `400–500ms`; transições CSS em `src/index.css` aceleradas para `180–220ms`). 14 testes + build aprovados.

### Turno 4 — Ciclo Iterativo de Auditoria UI (Unslop + Frontend/UI)
- **Solicitação:** Orquestrar ciclo iterativo (até 3 rodadas) com dois auditores paralelos somente leitura (**Auditor 1: `unslop`** e **Auditor 2: `audit` + `a11y`**, sem `unslop`) e um Desenvolvedor corretor. Escopo escolhido pelo usuário: todo o frontend (`src/App.tsx`, `src/index.css`, `src/components/**`), preservando o HTML bruto e o bug intencional de `375px` da simulação.
- **Ciclo 1:** Auditor 1 reportou `3 Alto, 5 Médio, 1 Baixo` e Auditor 2 reportou `4 Alto, 5 Médio, 2 Baixo`. Consolidados em **17 achados únicos (`CONS-01` a `CONS-17`)** e todos corrigidos:
  - Alvos táteis `>= 44×44px` no mobile (`prompt-send-button`, header, Explorer, botões de viewport, menu mobile do site simulado).
  - Anéis `:focus-visible` de alto contraste (`>= 3:1`) em todos os temas.
  - Focus trap completo (`Tab` / `Shift+Tab`) e bloqueio de scroll (`document.body.style.overflow = 'hidden'`) no modal `WindowsFileExplorer`.
  - Contraste WCAG AA (`--text-muted` e `--text-secondary`).
  - Substituição do `role="tree"` inválido por semântica **WAI-ARIA Disclosure Navigation** (`<nav><ul><li><button aria-expanded>` e `aria-current`).
  - `@container (max-width: 600px)` no preview *Atelier Kova* para evitar quebra em smartphones `390px` mesmo após retorno ao modo `desktop`.
  - `prefers-reduced-motion` global, regiões `role="status" aria-live="polite"`, `scroll-mt-16`, `tabular-nums`, `color-scheme: dark/light`, padronização de ícones SVG `16x16` (`strokeWidth={1.5}`), remoção de microcopy triplicado e `AgentStatusBar` compacta em mobile.
  - Validações verdes (`16 testes`, `build` OK).
- **Ciclo 2:** Auditor 1 (`unslop`) retornou **ZERO ACHADOS**. O Auditor 2 foi interrompido pelo usuário devido à entrada da evolução v0.3.

### Turno 5 — v0.3.0: Workspace Integrado (70/30), Prompt Editável e Criação Progressiva
- **Solicitação:** Evoluir a demonstração para mostrar a construção do site e a construção da documentação Markdown como duas partes inseparáveis do mesmo processo.
- **Implementação:**
  - `FloatingPromptBox.tsx` passou a ter `<textarea>` **editável** (com envio por `Ctrl+Enter` / `Cmd+Enter`, preservando `Enter` para quebra de linha) e recebeu o prompt detalhado completo de especificação das 7 seções, acessibilidade e documentação.
  - Raiz do workspace renomeada para `atelier-kova/`. Apenas `agents/*.md` iniciam visíveis (`idle`); todos os demais documentos começam `'hidden'` e são criados progressivamente ao longo de **21 etapas** (`~11.1s`) com rastreamento de `activeAgent`, `consultedFiles`, `createdFiles`, `updatedFiles` e `fileTimestamps`.
  - Criado **`AgentWorkspacePanel.tsx`** em layout desktop ~70/30 (`xl:grid-cols-[minmax(0,7fr)_minmax(360px,3fr)]`) ao lado do `SimulatedBrowser`, com alternância `Seguindo ativo / Modo manual`, toggle **`Preview / Source`**, bloco **`Diff recente`** (`-`/`+`), checklists `[x]`/`[~]`/`[ ]`, links internos clicáveis entre documentos `.md` e botão **`Reiniciar simulação`** (`resetSimulation()`).
  - Adicionadas as seções **Serviços** e **Contato** em `AtelierKovaSite.tsx` (completando as 7 seções do prompt).
  - Validações verdes (**7 arquivos, 17 testes**), verificação visual (`1440x900` com `69.1%` Browser / `29.6%` Workspace e `390x844` sem overflow) e Code Review independente (`APROVADO COM RESSALVAS`, 0 críticos/altos) com extração compartilhada de `hasVisibleDescendant` / `DEFAULT_EXPANDED_FOLDERS`, blockquote multilinha em `task-001.md` e ajuste tátil em `Preview / Source`.
  - Notas do Obsidian atualizadas até a `v0.3.0`.

### Turno 6 — v0.4.0: Redesign Visual Experimental e Cinematográfico *(estado atual no código, pré-revisão final)*
- **Solicitação:** Transformar todo o portfólio em uma experiência visual experimental, cinematográfica e profissional (fundo escuro com ambiente + grid + partículas, Hero com tipografia gigante + elementos 3D + agentes conectados, conexões animadas entre agentes, scanner na auditoria, seções de Projetos, Tecnologias interativas, Sobre Mim e Contato, microinterações como tilt 3D, spotlight e magnetic buttons), sem inventar dados falsos nem adicionar dependências pesadas sem justificativa.
- **O que já foi implementado no código:**
  - **Zero novas dependências npm** (implementado com CSS GPU-composited + Canvas 2D com projeção 3D matemática + hooks leves, economizando bundle e garantindo compatibilidade).
  - **Fase 1:** Novos tokens em `src/index.css` (`#06080f`, `#0d121f`, `#3b82f6`, `#8b5cf6`, `#22d3ee`), `.glass-panel`, `.spotlight-card`, `.ambient-perspective-grid`, animações (`ambient-drift`, `scanner-sweep`, `pulse-flow`), `src/hooks/useInteractiveEffects.ts` (`useScrollReveal`, `useCardSpotlightTilt`, `useMagneticButton`), `AmbientBackground.tsx` (orbs + grid + constelação adaptativa em Canvas) e `ScrollProgressBar.tsx`.
  - **Fase 2:** `HeroOrbitalCanvas.tsx` (núcleo luminoso, 3 anéis orbitais 3D, 4 satélites conectados com parallax ao ponteiro), `HeroSection.tsx` (grade 7/5 assimétrica, tipografia expressiva com gradiente no destaque, botão magnético) e `PlatformHeader.tsx` atualizado para `Pedro Gonçalves / Aether Studio` com links para `#projetos`, `#tecnologias`, `#sobre`, `#contato`, `#demo-stage`.
  - **Fase 3:** `FloatingPromptBox.tsx` e `AgentWorkspacePanel.tsx` com `.glass-panel` e glow sutil; `AgentStatusBar.tsx` com barra animada de handoffs e halos cromáticos por agente; `SimulatedBrowser.tsx` com `audit-scanner-overlay` animado durante `phase === 'auditing'`.
  - **Fase 4:** Criadas `ProjectsSection.tsx`, `TechConstellationSection.tsx` (grafo SVG interativo com filtros por 7 categorias), `AboutSection.tsx` e `ContactSection.tsx` (`mailto:pedrohq238@gmail.com`, `github.com/P3dro236`, `github.com/P3dro236/portfolio`), integradas em `App.tsx`.
  - **Fase 5 (parcial):** Criado `PortfolioSections.test.tsx` e atualizado `SimulatedBrowser.test.tsx`. Executados `npm run typecheck`, `npm run lint`, `npm run test` (**8 arquivos, 20 testes passando**, com aviso benigno do `jsdom` sobre `HTMLCanvasElement.getContext` não mockado em `setup.ts`) e `npm run build` (`dist/assets/index-B-rEaPf7.js 357.46 kB`, `55.57 kB` CSS, `1.14s`).
  - **Interrompido antes de concluir:** O subagente de verificação visual multi-viewport da v0.4 foi cancelado pelo usuário para solicitar este arquivo de handoff.

---

## 4. Arquitetura Técnica e Inventário Atual de Arquivos

### Stack & Scripts (`package.json`)
- **Dependências:** `react` (`^19.1.0`), `react-dom` (`^19.1.0`)
- **DevDependencies:** `vite`, `@vitejs/plugin-react`, `typescript` (`^5.8.3`), `tailwindcss` + `@tailwindcss/vite` (`^4.1.4`), `vitest` (`^3.1.2`), `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `eslint` (`^9.25.1`), `typescript-eslint`, `eslint-plugin-react-hooks`.
- **Scripts (Windows PowerShell 5.1 — não usar `&&`, usar `;`):**
  - `npm run dev` | `npm run typecheck` | `npm run lint` | `npm run test` | `npm run build`

### Mapa Completo de Arquivos em `src/`
- **Núcleo de Simulação (lógica pura desacoplada da UI):**
  - `src/simulation/types.ts` — contratos `SimulationPhase` (9 estados), `AgentId`, `FileStatus`, `ExecutionLogEntry`, `FileDiff`, `TimelineStep`, `SimulationSnapshot`.
  - `src/simulation/workspaceData.ts` — `DEMO_PROMPT` completo, árvore `WORKSPACE_TREE` (`atelier-kova/`), `INITIAL_FILE_STATUSES`, `FILE_OWNERS`, `DEFAULT_EXPANDED_FOLDERS`, `hasVisibleDescendant`, `getFileContent`, `getFileDiff`.
  - `src/simulation/timeline.ts` — `TIMELINE_STEPS` (21 etapas, ~`11.1s`), `SEND_ANIMATION_MS = 350`, `createInitialSnapshot`, `createSendingSnapshot`, `buildSnapshotAtStep`.
  - `src/simulation/useSimulationTimeline.ts` — retorna `{ snapshot, submitPrompt, resetSimulation }`.
- **Hooks de Interação:**
  - `src/hooks/useInteractiveEffects.ts` — `useScrollReveal`, `useCardSpotlightTilt`, `useMagneticButton`.
- **Componentes da Plataforma e Demonstração:**
  - `src/App.tsx` — orquestra `ScrollProgressBar`, `AmbientBackground`, `PlatformHeader`, `HeroSection`, `#demo-stage`, `ProjectsSection`, `TechConstellationSection`, `AboutSection`, `ContactSection` e `<footer>`.
  - `src/components/ScrollProgressBar.tsx` — barra superior `2px` via `scaleX`.
  - `src/components/AmbientBackground.tsx` — orbs radiais, grid em perspectiva e constelação Canvas adaptativa.
  - `src/components/PlatformHeader.tsx` — header sticky com navegação entre seções.
  - `src/components/HeroSection.tsx` & `src/components/HeroOrbitalCanvas.tsx` — Hero 7/5 com cena 3D em Canvas 2D.
  - `src/components/FloatingPromptBox.tsx` — composer editável estilo Gemini; envio manual por clique ou `Ctrl+Enter`.
  - `src/components/AgentStatusBar.tsx` — stepper de fases + linha animada de handoff + cards dos 4 agentes + slot do launcher Explorer.
  - `src/components/SimulatedBrowser.tsx` — janela do navegador com URL, alternância `Desktop / 375px`, banner de auditoria e `audit-scanner-overlay`.
  - `src/components/preview/AtelierKovaSite.tsx` & `ArchitectureMedia.tsx` — landing page simulada em 7 seções com HTML progressivo (`0..6`), CSS progressivo (`0..8`), placas SVG locais, bug intencional `.kova-nav-bug` em `375px` e correção `.kova-menu-fixed` (`44×44px`).
  - `src/components/AgentWorkspacePanel.tsx` — painel integrado (~30% desktop) com árvore progressiva, modo `Seguindo ativo / Modo manual`, `Preview / Source`, diffs `-`/`+` e metadados.
  - `src/components/WindowsFileExplorer.tsx` — launcher minimizado + modal flutuante Windows 11 com focus trap, bloqueio de scroll do body, navegação disclosure WAI-ARIA e `Preview / Source`.
  - `src/components/MarkdownRenderer.tsx` — parser declarativo em React (títulos `h3–h5`, listas, checklists, tabelas com `tabular-nums`, blocos de código, links internos `atelier-kova/...` clicáveis e blocos `[[CHANGED]]`).
  - `src/components/ProjectsSection.tsx`, `TechConstellationSection.tsx`, `AboutSection.tsx`, `ContactSection.tsx` — seções institucionais do portfólio.
  - `src/components/Icons.tsx` — SVGs monocromáticos `16x16` (`strokeWidth={1.5}`, `aria-hidden="true"`) + ícones Windows 11 (`WinFolderIcon`, `WinMarkdownFileIcon`).
- **Suíte de Testes (8 arquivos, 20 testes):**
  - `src/simulation/timeline.test.ts` (3), `src/simulation/useSimulationTimeline.test.tsx` (2), `src/components/FloatingPromptBox.test.tsx` (3), `src/components/PortfolioSections.test.tsx` (3), `src/components/AgentWorkspacePanel.test.tsx` (1), `src/components/WindowsFileExplorer.test.tsx` (4), `src/components/SimulatedBrowser.test.tsx` (3), `src/App.test.tsx` (1).

### Contratos de Teste (`data-testid`) que NÃO Devem Quebrar
- `floating-prompt-box`, `prompt-send-button`, `expanded-workbench`, `restart-simulation-button`
- `simulated-site-blank`, `simulated-site-content`, `browser-audit-banner`, `audit-scanner-overlay`
- `agent-workspace-panel`, `workspace-mode-preview`, `workspace-mode-source`, `workspace-file-diff`, `workspace-document-body`, `workspace-source-pre`, `workspace-node-<arquivo>`
- `workspace-launcher`, `windows-file-explorer`, `explorer-close-button`, `explorer-mobile-back`, `explorer-file-<arquivo>`, `markdown-viewer-content`, `markdown-changed-block`

---

## 5. Regras, Restrições e Segundo Cérebro (Obsidian)

- **Restrições invioláveis:**
  1. **Zero IA real / zero backend / zero chamadas externas ou CDNs** na simulação.
  2. **Envio estritamente manual** na demonstração (nunca reintroduzir envio automático por scroll/timer).
  3. **Preservar integridade funcional** da construção HTML → CSS, auditoria `375px`, correção `44×44px` e `AgentWorkspacePanel`.
  4. **Nunca inventar métricas, clientes, cargos ou barras de domínio em `%`.**
  5. **Acessibilidade e `prefers-reduced-motion`:** manter alvos `>= 44px` no mobile, contraste WCAG AA, `:focus-visible`, focus trap no modal e zero overflow horizontal.
- **Obsidian Vault:** `C:\Users\pedro\Documents\Obsidian Vault\Portfolio\`
  - Índice: `00 - MOC Portfolio.md`
  - Notas atômicas em `Agentic-Portfolio/`: `README.md`, `PROJECT.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `IMPLEMENTATION-PLAN.md`, `DECISIONS.md`, `UI-DESIGN.md`, `ANIMATION-TIMELINE.md`, `FILE-STRUCTURE.md`, `CHANGELOG.md`, `NEXT-STEPS.md` *(atualizadas até v0.3.0; precisam ser sincronizadas com a v0.4.0 ao finalizar)*.

---

## 6. Backlog Imediato Sugerido para o Claude (Orquestrador)

1. **Integrar os dados reais do currículo nas novas seções (`v0.4`):**
   - Atualizar `ProjectsSection.tsx` para destacar os projetos reais do portfólio de Pedro (`PaulaM_Portifolio`, `ChatBot-Tarefas`, `MG Control / Tonebase`, além do próprio `Aether Studio`), mantendo rigorosamente apenas fatos reais do currículo e deste repositório.
   - Revisar `TechConstellationSection.tsx` para refletir com fidelidade sua stack real (Frontend: JS ES6+, HTML5, CSS3, Tailwind CSS, Bootstrap 5, React/Vite; Em estudo: TypeScript, Docker; Back-end: Node.js, Express, PostgreSQL; Ferramentas/IA: Git, Vercel, VPS Linux/SSH, Chrome DevTools, E2E, Antigravity, Claude) sem inventar níveis ou porcentagens.
   - Enriquecer `AboutSection.tsx` com a trajetória real (ADS na Uniube 2º semestre, Jovem Aprendiz em Suporte de TI, criação do `blocoDeNotasVivo` na Vivo, inglês C1).
2. **Limpar ruído de `jsdom` nos testes:**
   - Adicionar stub seguro em `src/test/setup.ts` para `HTMLCanvasElement.prototype.getContext = () => null` evitando o stderr de `Not implemented` ao rodar `App.test.tsx`.
3. **Executar Auditoria Visual + Code Review da v0.4:**
   - Validar visualmente em **Ultrawide (`1920x1080`)**, **Desktop (`1440x900`)**, **Tablet (`768x1024`)** e **Mobile (`390x844`)** (verificando zero console errors, zero overflow horizontal, legibilidade e fluidez das animações).
   - Aplicar revisão independente (`code-review`), garantir `typecheck`, `lint`, `test` e `build` verdes.
4. **Atualizar Obsidian (`v0.4.0`) e preparar Commit Git:**
   - Atualizar `UI-DESIGN.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `FILE-STRUCTURE.md` e `CHANGELOG.md` no Obsidian.
   - Quando autorizado pelo usuário, organizar commit(s) seguindo **Conventional Commits** (atualmente todos os arquivos desde o primeiro scaffold estão não-commitados no working tree).
