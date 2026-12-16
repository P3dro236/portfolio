# Integração dos Projetos Reais (`#projetos`)

Voltar para [Índice da Documentação](../README.md).

## Estrutura da Seção
`src/components/ProjectsSection.tsx` combina um seletor superior (grade tátil de 4 cards no desktop; faixa horizontal sticky no celular) com um palco de visualização `16:9` e um dossiê técnico em 4 colunas (*O que foi desenvolvido*, *Problema resolvido*, *Contribuição e desafios*, *Resultados reais*).

Ao acionar o botão de expansão ou clicar no print do palco, `src/components/ProjectFullscreenModal.tsx` abre o projeto em tela cheia via `createPortal` com animação FLIP originada no retângulo do card.

## Estratégia por Tipo de Projeto

| # | Projeto | `previewType` | Fonte do Preview | Comportamento no Modal Fullscreen |
| :--- | :--- | :--- | :--- | :--- |
| `01` | **Tonebase (MG Control)** | `iframe` | Poster `public/previews/tonebase-poster.png` + embed `https://tonebase.tech/pt/` | Carrega a aplicação publicada dentro de `iframe` sandboxed (`allow-scripts allow-same-origin allow-forms allow-popups`, `referrerPolicy="no-referrer"`), com detecção offline e timeout de 10s para fallback. |
| `02` | **Portfólio Paula Miotto** | `iframe` | Poster `public/previews/paulam-poster.png` + embed `https://paulamiotto.vercel.app/` | Mesmo fluxo sandboxed com link direto para nova aba e repositório público no GitHub. |
| `03` | **Bloco de Notas Vivo** | `desktop-app` | Poster `public/previews/bloco-de-notas-vivo-poster.png` + app local `/apps/bloco-de-notas-vivo/index.html` | Renderiza o aplicativo real adaptado para web dentro de moldura desktop (`585×710` no desktop; fluido `100dvh` no mobile) ao lado de um guia interativo com 4 dicas e botão **Recarregar exemplo fictício** via `postMessage`. |
| `04` | **Chatbot de Tarefas** | `media` *(em evolução)* | `ProjectArchitectureOverview` (fluxo em 3 passos) + link para `P3dro236/ChatBot-Tarefas` | Exibe a visão de arquitetura local (WhatsApp → Gemini Structured Outputs → Express v5 + Zod + PostgreSQL). No roadmap imediato, evoluirá para sandbox interativo com grafo de fluxo do backend. |

## Detalhes da Integração `Bloco de Notas Vivo`
- Os ativos estáticos ficam isolados em `public/apps/bloco-de-notas-vivo/` (`index.html`, `styles/main.css`, `scripts/{main,masks,pageCreator,fileCreator}.js`, `icons/`).
- O `iframe` recebe `sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads"` e `allow="clipboard-write"` para permitir cópia sem pontuação e exportação `.txt`.
- O botão `desktop-app-reset-sample` comunica com o app por `window.postMessage({ type: 'bloco-demo:reset-sample' }, window.location.origin)`.
- **Regra de privacidade:** a demonstração utiliza exclusivamente dados 100% fictícios, sem nenhuma informação real de clientes nem telas de sistemas internos (SAP).

Ver também: [Responsividade e Mobile](../design/responsividade-mobile.md) · [Roadmap Técnico](../produto/roadmap.md).
