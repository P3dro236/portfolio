# Design System e Movimento

Voltar para [Índice da Documentação](../README.md).

## Direção Estética
O portfólio adota uma linguagem **editorial-arquitetônica e instrumental**:
- Contenção cromática baseada em superfícies escuras minerais (**Obsidiana**), inversão de polaridade em **Papel** na seção de contato e um único acento quente (**Terracota**).
- Divisórias estruturais `1px` hairline, grids assimétricos de 12 colunas, indexação monoespaçada tabular (`01 / 07` a `07`) e ausência deliberada de gradientes decorativos, neon ou `backdrop-blur` pesado.

## Paleta Oficial (`src/index.css`)

| Token CSS | Valor | Aplicação |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0e0f0e` | Fundo principal (Obsidiana mineral) |
| `--bg-surface` | `#161816` | Cards, painéis e cabeçalhos internos |
| `--bg-elevated` | `#1e211e` | Superfícies elevadas e destaques sutis |
| `--bg-recessed` | `#0a0b0a` | Áreas recuadas (`#demo-stage`, chrome de preview) |
| `--bg-paper` | `#ecece7` | Fundo claro da seção `#contato` e botões de alto contraste |
| `--ink-paper` | `#0e0f0e` | Texto principal sobre `--bg-paper` |
| `--text-primary` | `#ecece7` | Texto principal sobre escuro |
| `--text-secondary` | `#a8aba5` | Texto de corpo e descrições |
| `--text-muted` | `#868a83` | Metadados, eyebrows e rótulos secundários |
| `--border-hairline` | `rgba(236, 236, 231, 0.1)` | Divisórias finas `1px` |
| `--border-strong` | `rgba(236, 236, 231, 0.22)` | Bordas de controles interativos e foco estrutural |
| `--accent` / `--accent-editorial` / `--accent-active` | `#d96b43` | Acento único sobre escuro (**Terracota**) |
| `--accent-editorial-on-paper` | `#9a3412` | Terracota escuro sobre `--bg-paper` (contraste WCAG) |
| `--accent-done` | `#6faf84` | Estado concluído na simulação |
| `--accent-warn` | `#d4a359` | Estado de revisão/alerta na simulação e avisos |

## Tipografia Self-Hosted (`src/main.tsx`)
Todas as famílias são empacotadas localmente via `@fontsource/*` (zero dependência de CDN):
- **Display (`--font-display`):** `Newsreader` (pesos `300`, `400`, `400-italic`).
  - Hero `h1`: `clamp(2.65rem, 6.1vw, 5.25rem)`, `line-height: 1.02`, `letter-spacing: -0.025em`.
  - Títulos de seção `h2`: `text-3xl sm:text-5xl`, `line-height: 1.08`, `letter-spacing: -0.02em`.
  - O itálico terracota é reservado exclusivamente a dois títulos: *"agentes de IA"* (`#demo-stage`) e *"conversar"* (`#contato`).
- **Interface (`--font-sans`):** `Plus Jakarta Sans` (pesos `400`, `500`, `600`).
- **Técnica/Tabular (`--font-mono`):** `JetBrains Mono` (pesos `400`, `500`), combinada com `.tabular-nums` (`font-variant-numeric: tabular-nums`).

## Layout, Espaçamento e Acessibilidade Visual
- **Container padrão:** `max-w-[1320px] mx-auto px-4 sm:px-8`.
- **Ritmo vertical:** `py-20 sm:py-32` (`py-20 sm:py-28` em `#projetos` e `#demo-stage`).
- **Alvos de toque:** mínimo `44×44px` em botões e links interativos no celular.
- **Foco de teclado:** `outline: 2px solid var(--accent-active); outline-offset: 2px` em `:focus-visible`.
- **Containment CSS:**
  - `#inicio`, `#sobre`, `#experiencia`, `#contato`: `contain: layout style`.
  - `#competencias`, `#projetos`: `contain: style` (sem `layout`, preservando `position: sticky`).

## Curvas de Movimento e Otimizações de Fluidez
- `--ease-editorial: cubic-bezier(0.16, 1, 0.3, 1)`
- `--ease-out-quint: cubic-bezier(0.22, 1, 0.36, 1)`
- `--ease-spring-snappy: cubic-bezier(0.34, 1.35, 0.64, 1)`
- **Barra de progresso superior (`ScrollProgressBar.tsx`):** `3px` fixos usando **CSS Scroll-Driven Animations** (`animation-timeline: scroll(root block)`) direto na GPU, com fallback em `requestAnimationFrame` + `scale3d`.
- **Composição leve:** `PlatformHeader` usa fundo opaco `bg-[#0e0f0e]/97` com `[transform:translateZ(0)]` e `[contain:layout_style]` sem `backdrop-blur`; o backdrop do modal anima apenas `opacity`.

Ver também: [Responsividade e Mobile](./responsividade-mobile.md) · [Regras de Negócio](../produto/regras-de-negocio.md).
