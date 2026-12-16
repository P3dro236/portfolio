# Build, Testes e Deploy

Voltar para [Índice da Documentação](../README.md).

## Scripts do Projeto (`package.json`)
| Script | Comando | Finalidade |
| :--- | :--- | :--- |
| `npm run dev` | `vite --host` | Servidor de desenvolvimento local |
| `npm run typecheck` | `tsc --noEmit` | Checagem estrita de tipos TypeScript |
| `npm run lint` | `eslint .` | Análise estática ESLint + React Hooks |
| `npm run test` | `vitest run` | Execução completa das suítes Vitest (`jsdom`) |
| `npm run build` | `tsc -b && vite build` | Build de produção em `dist/` (inclui `dist/CNAME`) |
| `npm run preview` | `vite preview` | Prévia local do bundle gerado em `dist/` |

## Suíte de Testes (10 Arquivos · 42 Testes)
- `src/App.test.tsx` — ordem das 7 seções, ciclo completo das 24 etapas em `3x`, modo `showcase` e animações FLIP.
- `src/components/PortfolioSections.test.tsx` — Hero, menu mobile acessível, clique direto + dwell, modal fullscreen (`popstate` + scroll lock), barras sticky mobile com teclado, `TechConstellationSection`, copy em 1ª pessoa e `Copiar e-mail`.
- `src/components/FloatingPromptBox.test.tsx` — `<textarea>` somente leitura (`readOnly` / `aria-readonly`) e envio manual (clique e `Ctrl+Enter`).
- `src/components/AgentWorkspacePanel.test.tsx` — streaming progressivo, Preview/Source, diff, links internos e guarda contra loops em todas as 24 etapas.
- `src/components/SimulatedBrowser.test.tsx` — filtros do Atelier Kova, ficha técnica, validação local e créditos de imagem.
- `src/components/WindowsFileExplorer.test.tsx` — navegação de pastas, fechamento e botão voltar mobile.
- `src/components/ScrollProgressBar.test.tsx` — suporte a CSS scroll-timeline e fallback `rAF`.
- `src/hooks/useSmoothScroll.test.tsx` — rolagem inercial e âncoras internas.
- `src/simulation/timeline.test.ts` — integridade das 24 etapas e consistência dos arquivos.
- `src/simulation/useSimulationTimeline.test.tsx` — temporização, pausa, navegação entre etapas e pular para o fim.

## Contrato de `data-testid`
Os seletores abaixo sustentam a suíte automatizada e devem ser preservados em alterações futuras:

| Escopo | `data-testid` |
| :--- | :--- |
| Navegação & Progresso | `scroll-progress-bar`, `scroll-progress-fill`, `mobile-menu-toggle`, `mobile-nav-menu` |
| Competências & Projetos | `competencias-sticky-bar`, `projetos-sticky-bar`, `project-fullscreen-trigger`, `project-preview-stage` |
| Modal de Projetos | `project-fullscreen-dialog`, `project-fullscreen-close`, `project-fullscreen-iframe`, `desktop-app-reset-sample`, `project-media-slot` |
| Simulação (`#demo-stage`) | `floating-prompt-box`, `prompt-send-button`, `expanded-workbench`, `demo-prev-step`, `demo-play-pause`, `demo-next-step`, `demo-skip-end`, `restart-simulation-button`, `demo-mobile-tab-site`, `demo-mobile-tab-docs`, `demo-browser-stage`, `demo-docs-stage` |
| Preview & Documentos | `browser-audit-banner`, `audit-scanner-overlay`, `simulated-site-blank`, `simulated-site-content`, `agent-workspace-panel`, `workspace-mode-preview`, `workspace-mode-source`, `resume-autofollow-button`, `workspace-file-diff`, `workspace-document-body`, `workspace-source-pre`, `markdown-changed-block`, `markdown-frontmatter` |
| Explorador Windows 11 | `workspace-launcher`, `windows-file-explorer`, `explorer-close-button`, `explorer-mobile-back`, `markdown-viewer-content` |

## CI/CD e Publicação (`GitHub Pages`)
O workflow `.github/workflows/ci.yml` (**CI & Deploy Pages**) opera com menor privilégio:
- **Em `pull_request` para `main`:** executa somente o job `validate` (`permissions: contents: read`) com `npm ci`, `typecheck`, `lint`, `test` e `build`.
- **Em `push` para `main` (ou `workflow_dispatch`):** após o job `validate` passar, empacota `./dist` via `actions/upload-pages-artifact@v3` e publica no environment `github-pages` via `actions/deploy-pages@v4` (`permissions: pages: write, id-token: write`, `concurrency: pages` com `cancel-in-progress: false`).
- **Domínio customizado:** `public/CNAME` garante a presença de `dist/CNAME` no artefato publicado, mantendo `https://p3dro236.dev/` servindo apenas o build de produção (rotas de código-fonte como `/package.json` e `/src/main.tsx` retornam `404`).

Ver também: [Fluxo de Agentes e Revisão](./fluxo-agentes.md) · [Visão Geral](../arquitetura/visao-geral.md).
