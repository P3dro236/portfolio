# Responsividade e Experiência Mobile

Voltar para [Índice da Documentação](../README.md).

## Regra de Escopo
As adaptações móveis abaixo atuam especificamente abaixo de `640px` (retrato) e em celulares em paisagem (`orientation: landscape` com `max-height: 500px` e `max-width: 1023px`), preservando integralmente o layout de desktop e tablet.

Media query centralizada em `src/utils/viewport.ts` (`MOBILE_COMPACT_BAR_QUERY`):
```css
(max-width: 639px), (orientation: landscape) and (max-height: 500px) and (max-width: 1023px)
```

## 1. Navegação Principal Mobile (`PlatformHeader.tsx`)
- Abaixo de `1024px`, o cabeçalho exibe o nome truncado com segurança (`min-w-0`), um atalho direto para **Contato** e o botão **Menu** (`44×44px`, `aria-expanded`, `aria-controls="mobile-nav-menu"`).
- O drawer lista todas as 6 seções com alvos de pelo menos `44px`, fecha ao selecionar um item, ao redimensionar para desktop ou com `Escape` (devolvendo foco ao botão **Menu**).

## 2. Barras Horizontais Sticky (`#competencias` e `#projetos`)
Para eliminar o vai-e-volta de rolagem ao trocar de domínio ou projeto no celular:
- Ambas as seções utilizam `position: sticky` nativo em CSS (`.mobile-sticky-bar`) com faixa horizontal rolável de chips (`.mobile-sticky-track`, `min-height: 44px`, `white-space: nowrap`, `overscroll-behavior-x: contain`).
- A barra entra naturalmente com o scroll da página, fixa logo abaixo do cabeçalho (`top: calc(45px + 0.75rem)`) e sai empurrada pelo fim da própria seção — as duas barras nunca coexistem na tela.
- **Limite de altura (≤ 30% da viewport):** em paisagem de celular (`max-height: 500px` e `max-width: 1023px`), `.mobile-header-bar` passa a `position: relative` e `.mobile-sticky-bar` fixa em `top: 0`, mantendo o chrome fixo total abaixo de `22%` da altura útil.
- **Sincronização automática (`src/utils/viewport.ts`):**
  - `scrollChipIntoView` centraliza o chip ativo caso esteja fora da área visível da barra.
  - `alignContentBelowStickyBar` ajusta a rolagem para que o conteúdo trocado comece logo abaixo da barra sticky.
  - Navegação por teclado (`ArrowLeft`, `ArrowRight`, `Home`, `End`) funciona em ambas as barras, respeitando `prefersReducedMotion()` na rolagem programática.

## 3. Modal Fullscreen de Projetos (`ProjectFullscreenModal.tsx`)
Garante que o botão **Fechar** permaneça sempre visível e acessível em navegadores reais (Chrome Android e Safari iOS), em retrato e paisagem:
- `index.html` define `viewport-fit=cover`.
- `.modal-fullscreen-root` usa `height: 100vh; height: 100dvh;` em camada fixa `inset-0 z-50`.
- `.modal-fullscreen-header` é `relative z-20 shrink-0` com `padding-top: max(0.5rem, env(safe-area-inset-top))` e laterais com `env(safe-area-inset-left/right)`, mantendo o botão **Fechar** (`>= 44×44px`) acima de qualquer `iframe`.
- A área do conteúdo usa `relative z-10 min-h-0 flex-1 overflow-hidden isolate` com `padding-bottom: env(safe-area-inset-bottom)`.
- **Scroll lock e botão Voltar do aparelho:** trava `overflow: hidden` e `overscroll-behavior: none` em `html` e `body`, salva/restaura `scrollY`, move foco com `preventScroll: true` e integra com `window.history.pushState` / `popstate` para que o botão **Voltar** feche o modal sem sair do portfólio.

Ver também: [Design System](./design-system.md) · [Integração dos Projetos](../arquitetura/integracoes-projetos.md).
