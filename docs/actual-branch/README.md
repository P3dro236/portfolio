# Branch Atual: `feat/showcase-fluid-motion`

> **Ciclo de vida:** esta pasta (`docs/actual-branch/`) existe apenas enquanto a branch estiver aberta e **deve ser removida ao realizar o merge na `main`**.

## Motivo da Branch
1. Ajustar o enquadramento (zoom) do poster de **Bloco de Notas Vivo** em `#projetos` para preencher melhor o stage exibindo apenas o primeiro botão verde (`+`) na base.
2. Elevar a fluidez e a satisfação tátil da animação de conclusão do `#demo-stage` (expansão do site mock Atelier Kova + descida dos documentos para baixo do site).

## O Que Esta Branch Faz
1. **Poster de `Bloco de Notas Vivo` (`99e26a6`):**
   - `public/previews/bloco-de-notas-vivo-poster.png` recapturado em `2848×1602` (Retina `2x`, exato `16:9`), enquadramento aproximado exibindo apenas o primeiro botão verde (`+`) acima da faixa de legenda.
2. **Coreografia ultra-fluida de conclusão no `#demo-stage`:**
   - `DemoStageSection.tsx`:
     - **Site mock (`browserWrapRef`):** expansão multi-keyframe (`1080ms`, `cubic-bezier(0.16, 1, 0.3, 1)`) com leve elevação (`-7px`, `scale(1.005)`), abertura horizontal ligeiramente adiantada em relação à altura (efeito Stage Manager) e `will-change` estritamente limitado ao voo (limpo em `onfinish`/`cancel`).
     - **Painel de documentos (`docsWrapRef`):** descida em **arco curvo sem colisão** (`1180ms`, `delay: 75ms`, `fill: 'backwards'`) — segura no lugar sem flicker enquanto o site inicia a elevação, cede para baixo antes de deslizar à esquerda e atraca suavemente em largura total abaixo do site.
     - **Alinhamento suave da câmera:** deslize `rAF` quintic ease-out (`860ms`) para enquadrar `#demo-stage` abaixo do cabeçalho fixo se o visitante estiver olhando a demo, cancelado instantaneamente ao tocar na roda/toque/teclado.
     - **Faixa de conexão editorial (`demo-docs-dock-cue`):** entra com stagger (`420ms`) entre o site expandido e os documentos, com atalho `"Ver documentos abaixo ↓"`.
   - `SimulatedBrowser.tsx` + `DemoFullscreenModal.tsx` + `src/index.css`:
     - Cross-settle interno (`.demo-showcase-site-settle`) eliminando o salto seco de `375px → desktop` quando a auditoria encerra.
     - Brilho de borda terracota 100% GPU-composited (`.demo-showcase-browser-stage::after`) marcando a conclusão sem neon.
     - **Zero armadilha de rolagem interna no mock inline:** em modo embutido no `#demo-stage`, a área de preview usa `overflow-hidden` (deixando a roda do mouse rolar a página do portfólio sem travar) e clicar no site ou em **"Ver em tela cheia ↗"** abre `DemoFullscreenModal` (com zoom FLIP, trava de scroll da página, alternador `Desktop`/`375px`, `Escape`, botão Voltar `popstate` e rolagem livre do Atelier Kova em tela cheia).
3. **Guia unificado de identidade e escrita (`docs/design/guia-de-identidade-e-escrita.md`):**
   - Consolida paleta (dark/light), tipografia, tom de voz em 1ª pessoa, fatos reais verificados e diretrizes práticas para replicar o estilo do portfólio no README de perfil do GitHub (`P3dro236`).
