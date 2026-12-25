# Design System e Movimento

Voltar para [Índice da Documentação](../README.md).

## Direção Estética
O portfólio usa uma linguagem **direta e ancorada no produto real** (as proibições estão no [Guia de Identidade](./guia-de-identidade-e-escrita.md)):
- Contenção cromática baseada em superfícies escuras minerais (**Obsidiana**), inversão de polaridade em **Papel** na seção de contato e um único acento quente (**Terracota**).
- Tela real do MG Control no hero, divisórias `1px` hairline e grids de 12 colunas, sem numeração, rótulos acima de títulos ou gradientes decorativos.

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
| `--text-muted` | `#868a83` | Informações secundárias |
| `--border-hairline` | `rgba(236, 236, 231, 0.1)` | Divisórias finas `1px` |
| `--border-strong` | `rgba(236, 236, 231, 0.22)` | Bordas de controles interativos e foco estrutural |
| `--accent` / `--accent-editorial` / `--accent-active` | `#d96b43` | Acento único sobre escuro (**Terracota**) |
| `--accent-editorial-on-paper` | `#9a3412` | Terracota escuro sobre `--bg-paper` (contraste WCAG) |
| `--accent-done` | `#6faf84` | Estado concluído na simulação |
| `--accent-warn` | `#d4a359` | Estado de revisão/alerta na simulação e avisos |

## Tipografia Self-Hosted (`src/main.tsx`)
Todas as famílias são empacotadas localmente via `@fontsource/*` (zero dependência de CDN):
- **Display (`--font-display`):** `Archivo Variable` (peso `600`, `font-stretch: 110%`, tracking `0`), aplicado pela classe `.font-display`.
  - Hero `h1`: `clamp(2.25rem, 4.7vw, 4.25rem)`, `line-height: 1.06`.
  - Títulos de seção `h2`: `text-3xl sm:text-5xl`, `line-height: 1.1`.
- **Atelier Kova (`--font-kova`):** `Newsreader` `400`, só dentro do site fictício da demonstração.
- **Interface (`--font-sans`):** `Plus Jakarta Sans` (pesos `400`, `500`, `600`).
- **Técnica (`--font-mono`):** `JetBrains Mono` (pesos `400`, `500`), só para código, URL e datas.

## Layout, Espaçamento e Acessibilidade Visual
- **Container padrão:** `max-w-[1320px] mx-auto px-4 sm:px-8`.
- **Ritmo vertical:** `py-20 sm:py-32` (`py-20 sm:py-28` em `#projetos` e `#demo-stage`).
- **Alvos de toque:** mínimo `44×44px` em botões e links interativos no celular.
- **Foco de teclado:** `outline: 2px solid var(--accent-active); outline-offset: 2px` em `:focus-visible`.
- **Containment CSS:**
  - `#inicio`, `#sobre`, `#experiencia`, `#contato`: `contain: layout style`.
  - `#competencias`, `#projetos`: `contain: style` (sem `layout`, preservando `position: sticky`).

## Curvas de Movimento e Otimizações de Fluidez
- **Sem animação de entrada:** as seções aparecem prontas. Movimento só em resposta a uma ação (trocar projeto, abrir modal, rodar a demo).
- **`prefers-reduced-motion: reduce`:** o CSS zera animações e transições, `useSmoothScroll` deixa a roda nativa e salta direto nas âncoras, e a demo abre o resultado sem animação de câmera.
- `--ease-editorial: cubic-bezier(0.16, 1, 0.3, 1)`
- `--ease-out-quint: cubic-bezier(0.22, 1, 0.36, 1)`
- `--ease-spring-snappy: cubic-bezier(0.34, 1.35, 0.64, 1)`
- **Barra de progresso superior (`ScrollProgressBar.tsx`):** `3px` fixos usando **CSS Scroll-Driven Animations** (`animation-timeline: scroll(root block)`) direto na GPU, com fallback em `requestAnimationFrame` + `scale3d`.
- **Composição leve:** `PlatformHeader` usa fundo opaco `bg-[#0e0f0e]/97` com `[transform:translateZ(0)]` e `[contain:layout_style]` sem `backdrop-blur`; o backdrop do modal anima apenas `opacity`.

Ver também: [Responsividade e Mobile](./responsividade-mobile.md) · [Regras de Negócio](../produto/regras-de-negocio.md).
