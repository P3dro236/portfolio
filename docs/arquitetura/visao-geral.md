# Visão Geral e Estrutura Técnica

Voltar para [Índice da Documentação](../README.md).

## Identificação
- **Site em produção:** https://p3dro236.dev/
- **Repositório:** https://github.com/P3dro236/portfolio
- **Pacote:** `pedro-goncalves-portfolio` (SPA estática em React + TypeScript + Vite)

## Stack Principal
| Camada | Tecnologias | Papel |
| :--- | :--- | :--- |
| Interface | React 19 (`^19.1.0`), TypeScript 5.8 (`^5.8.3`) | Componentização estrita e composição das 7 seções |
| Build & Estilo | Vite 7 (`^7.3`), Tailwind CSS v4 (`@tailwindcss/vite`) | Bundling estático (`dist/`) e tokens CSS |
| Fontes | `@fontsource/newsreader`, `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono` | Tipografia self-hosted sem chamadas externas |
| Testes | Vitest (`^3.1`), Testing Library (`@testing-library/react`, `jest-dom`), `jsdom` | Testes unitários, de integração, timers e acessibilidade |
| Qualidade | ESLint 9 (`typescript-eslint`, `eslint-plugin-react-hooks`), `tsc` | Validação estática de código e tipos |

## Organização de Diretórios
```text
.
├── .github/workflows/ci.yml              # Validação em PR/push e deploy automático de dist/ no Pages
├── docs/                                 # Documentação técnica e de produto (esta pasta)
├── index.html                            # HTML base, metadados SEO/OG, viewport-fit=cover e favicon SVG
├── public/
│   ├── CNAME                             # Domínio customizado (p3dro236.dev) incluído em dist/
│   ├── previews/                         # Posters reais 16:9 dos projetos
│   ├── atelier-kova/                     # 6 fotografias WebP com licença livre + CREDITS.md
│   └── apps/bloco-de-notas-vivo/         # Versão web interativa do app desktop (dados fictícios)
└── src/
    ├── main.tsx                          # Importação das fontes @fontsource e bootstrap do React
    ├── App.tsx                           # Barra de scroll, cabeçalho fixo e <main> com 7 <section>
    ├── index.css                         # Tokens :root, estilos .kova-*, mobile sticky, modal 100dvh
    ├── utils/viewport.ts                 # Media query mobile compacta, scroll de chips e alinhamento sticky
    ├── hooks/
    │   ├── useSmoothScroll.ts            # Rolagem inercial desktop (pointer: fine) e âncoras suaves
    │   ├── useInteractiveEffects.ts      # Revelação via IntersectionObserver e botões magnéticos (rAF)
    │   └── useMagneticDwell.ts           # Seletor tátil 0.4s + clique direto + som Web Audio opcional
    ├── components/                       # Seções editoriais, modal fullscreen e workbench da simulação
    └── simulation/                       # Timeline (24 etapas), hooks de estado e 23 Markdowns (?raw)
```

## Arquitetura de Renderização e Hooks

### Composição em `src/App.tsx`
`App` inicializa `useSmoothScroll()`, renderiza `ScrollProgressBar` e `PlatformHeader`, e organiza `<main>` na sequência fixa de 7 seções:
1. `#inicio` (`HeroSection`)
2. `#sobre` (`AboutSection`)
3. `#competencias` (`TechConstellationSection`)
4. `#projetos` (`ProjectsSection`)
5. `#demo-stage` (`DemoStageSection`)
6. `#experiencia` (`ExperienceSection`)
7. `#contato` (`ContactSection`)

### Hooks de Interação e Performance
- **`useSmoothScroll` (`src/hooks/useSmoothScroll.ts`):**
  - Em dispositivos desktop (`pointer: fine`), suaviza a roda do mouse em `requestAnimationFrame` com `maxScroll` em cache (atualizado por `ResizeObserver`), evitando leituras de layout durante o scroll.
  - Ignora elementos com rolagem própria (`<textarea>`, `<select>`, `<iframe>`, ancestrais `overflow-y: auto|scroll`) e cancela imediatamente quando o usuário usa scrollbar ou teclas de navegação.
  - Para links internos `#secao`, aplica rolagem interrompível com curva *quintic ease-out* respeitando o offset do cabeçalho (`64px`).
- **`useScrollReveal` (`src/hooks/useInteractiveEffects.ts`):**
  - Usa `IntersectionObserver` (`threshold: 0.02`, `rootMargin: '0px 0px -3% 0px'`) para revelar cada seção uma única vez, tratando também seções já ultrapassadas no carregamento/âncora.
- **`useMagneticButton` (`src/hooks/useInteractiveEffects.ts`):**
  - Aplica deslocamento sutil em `translate3d` dentro de `rAF` com `DOMRect` em cache (invalidado em `scroll`/`resize`) e é desabilitado automaticamente em telas de toque (`pointer: coarse`).
- **`useMagneticDwell` (`src/hooks/useMagneticDwell.ts`):**
  - Gerencia a retícula magnética, linha *tether* SVG, anel de progresso de `0.4s` e som tátil opcional via Web Audio API no seletor de projetos, mantendo **clique direto imediato** e navegação completa por teclado.

Ver também: [Simulação Multiagente](./simulacao-ia.md) · [Design System](../design/design-system.md).
