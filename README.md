# Pedro Henrique Gonçalves — Portfólio

Portfólio pessoal de engenharia front-end desenvolvido em **React 19**, **TypeScript**, **Vite 7** e **Tailwind CSS v4**, com identidade em Obsidiana (`#0e0f0e`) e Terracota (`#D96B43`).

> **Nota de transparência (`#demo-stage`):** A experiência interativa *Atelier Kova* apresentada na seção `Experiência Interativa` é uma **simulação local determinística** executada inteiramente no navegador, sem chamadas reais a APIs de IA ou backend externo.

---

## Visão Geral

O portfólio organiza 7 seções narrativas em página única:

1. **Hero** (`HeroSection.tsx`) — Apresentação e contexto profissional.
2. **Sobre Mim** (`AboutSection.tsx`) — Formação em Análise e Desenvolvimento de Sistemas (Uniube) e foco em engenharia front-end.
3. **Competências** (`TechConstellationSection.tsx`) — `tablist` vertical acessível por teclado separando tecnologias praticadas e em estudo (como TypeScript e Docker).
4. **Projetos** (`ProjectsSection.tsx` + `ProjectFullscreenModal.tsx`) — Seletor por clique ou teclado e preview em tela cheia para:
   - `Tonebase (MG Control)` (preview ao vivo via `iframe`)
   - `Portfólio Paula Miotto` (preview ao vivo via `iframe`)
   - `Bloco de Notas Vivo` (aplicação local embarcada em `public/apps/bloco-de-notas-vivo/` com comunicação segura via `postMessage`)
   - `Chatbot de Tarefas` (arquitetura documentada de sistema local WhatsApp + Gemini API Structured Outputs + Express v5 + Zod + PostgreSQL + 5 suítes `node --test`, com link para o repositório no GitHub)
5. **Experiência Interativa** (`DemoStageSection.tsx`) — Simulação coordenada por 4 agentes (*Orchestrator*, *Architect*, *Developer* e *Auditor*), com construção progressiva de HTML/CSS, auditoria em 375px, explorador de arquivos Markdown e transição FLIP ao concluir.
6. **Experiência e Formação** (`ExperienceSection.tsx`) — Trajetória profissional e acadêmica.
7. **Contato** (`ContactSection.tsx`) — E-mail, LinkedIn e GitHub.

---

## Stack Real

| Camada | Tecnologias |
| :--- | :--- |
| **UI & Linguagem** | React `19.1`, React DOM `19.1`, TypeScript `5.8` (`strict: true`) |
| **Build & Estilo** | Vite `7`, Tailwind CSS `4.1` (`@tailwindcss/vite`), Fontsource (`Archivo Variable`, `Newsreader` só na demo, `Plus Jakarta Sans`, `JetBrains Mono`) |
| **Testes** | Vitest `3`, Testing Library (`@testing-library/react`, `@testing-library/jest-dom`), `jsdom` |
| **Qualidade** | ESLint `9`, `typescript-eslint`, `eslint-plugin-react-hooks` |

---

## Arquitetura do Projeto

```text
src/
├── components/              # Seções editoriais, modal fullscreen (FLIP) e painéis da simulação
│   ├── DemoStageSection.tsx
│   ├── FloatingPromptBox.tsx
│   ├── AgentWorkspacePanel.tsx
│   ├── MarkdownRenderer.tsx # Parser declarativo em React (sem dangerouslySetInnerHTML)
│   ├── SimulatedBrowser.tsx
│   ├── WindowsFileExplorer.tsx
│   ├── ProjectsSection.tsx
│   └── ProjectFullscreenModal.tsx
├── hooks/
│   ├── useMagneticDwell.ts  # Motor de física de mola em rAF + áudio sintetizado Web Audio API
│   ├── useSmoothScroll.ts   # Rolagem fluida em rAF
│   └── useInteractiveEffects.ts
├── simulation/
│   ├── timeline.ts              # Roteiro determinístico de 24 etapas
│   ├── useSimulationTimeline.ts # Máquina de estados e controle de reprodução (3x)
│   ├── workspaceData.ts         # Metadados + preload sob demanda de documentos
│   └── rawDocsCatalog.ts        # Catálogo Markdown carregado via dynamic import()
└── test/
    └── setup.ts

public/
├── apps/bloco-de-notas-vivo/    # Utilitário legado embarcado (HTML/CSS/JS + ViaCEP + postMessage)
└── previews/                    # Capturas reais usadas nos cards de projeto
```

### Lazy Loading da Simulação (`rawDocsCatalog`)

Em `src/simulation/workspaceData.ts`, `preloadWorkspaceDocs()` carrega `rawDocsCatalog.ts` sob demanda via `import('./rawDocsCatalog')` quando a seção `#demo-stage` entra em viewport (`IntersectionObserver`), evitando incluir o catálogo completo de documentos Markdown no bundle inicial.

---

## Scripts Disponíveis

```bash
npm install        # Instala dependências
npm run dev        # Inicia servidor de desenvolvimento Vite (--host)
npm run typecheck  # Verifica tipos TypeScript (tsc --noEmit)
npm run lint       # Executa ESLint em todo o repositório
npm run test       # Executa a suíte de testes unitários e de componentes (Vitest)
npm run build      # Compila TypeScript (tsc -b) e gera build de produção (vite build)
npm run preview    # Pré-visualiza o build de produção localmente
```

---

## Decisões de Acessibilidade, Segurança e Performance

- **Acessibilidade (WAI-ARIA e Teclado):** `tablist` vertical com navegação por setas/`Home`/`End` em `TechConstellationSection.tsx`; focus trap e restauração de foco no `ProjectFullscreenModal.tsx` sincronizado com `history.pushState`/`popstate`; alvos interativos com área mínima `>= 44px` e feedback via `aria-live="polite"`.
- **Segurança:** `MarkdownRenderer.tsx` converte Markdown para elementos React sem `dangerouslySetInnerHTML`; `public/apps/bloco-de-notas-vivo/scripts/main.js` valida `event.origin === window.location.origin` no listener de `postMessage`; iframes externos utilizam `sandbox` restritivo e `referrerPolicy="no-referrer"`.
- **Performance:** `ScrollProgressBar.tsx` usa `@supports (animation-timeline: scroll(root block))` com fallback em `requestAnimationFrame` + `ResizeObserver`; `useMagneticDwell.ts` encerra o loop `rAF` automaticamente quando o ponteiro sai da arena e as molas estabilizam, além de evitar *layout thrashing* ao recalcular hitboxes.
