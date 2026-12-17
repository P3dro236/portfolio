# PLAN.md — Atelier Kova Website Master Plan

## 1. Problem and Context
Build the digital presence for **Atelier Kova**, a fictional contemporary architecture and interior design studio in São Paulo, avoiding two common pitfalls of auto-generated websites:
- **Generic SaaS template aesthetics:** decorative gradients, diffuse drop shadows, overly rounded corners, and uniform 3-column card grids.
- **False credibility:** invented awards, fictional clients presented as real, or ungrounded area metrics. Every section must clearly state the conceptual nature of the demonstration.

## 2. Target Audience and Reading Scenarios
- **Residential and institutional clients (simulated scenario):** evaluate spatial repertoire, clarity of process, technical services, and initial contact flow.
- **Technical portfolio visitors:** inspect progressive DOM construction (`HTML 1/6 → 6/6`), layered CSS application (`CSS 1/8 → 8/8`), detection of the `375px` mobile bug, and coherence between documentation and rendered code.

## 3. Product and Engineering Goals
1. Convey structural rigor through editorial typography, disciplined negative space, and real openly licensed architectural photography.
2. Enforce strict separation between semantic structure (pure HTML5) and visual presentation (progressive CSS), per `DEC-001`.
3. Deliver WCAG 2.2 AA accessibility (`>= 4.5:1` contrast, visible focus rings, proper landmarks, and `>= 44×44px` touch targets).
4. Run 100% offline/locally inside the simulated browser with zero external CDNs or runtime network calls.

## 4. Scope and Out of Scope
- **In scope:** 9 functional blocks (Header, Hero, Filterable Projects, Interactive Technical Spec Sheet, Studio, 4-stage Process, Services, Local-validation Contact Form, and Footer with credits), responsiveness across `1280px`, `768px`, and `375px`, and synchronized live documentation.
- **Out of scope:** Admin CMS, real email/CRM submission, external map embeds, continuous decorative animations, and fabricated metrics.

## 5. Sitemap and Navigation Contract
Every navigation entry point (header `<nav>`, mobile drawer, and footer links) follows these exact **5 destinations**:
1. `Projects` (`#kova-projetos`) — asymmetric grid with typology filters + anchor to `#kova-ficha`
2. `Studio` (`#kova-estudio`) — design methodology and fictional transparency note
3. `Process` (`#kova-processo`) — 4 numbered stages from site study to construction
4. `Services` (`#kova-servicos`) — 3 technical practices in horizontal bands
5. `Contact` (`#kova-contato`) — illustrative address and locally validated inquiry form

## 6. Detailed Content per Section
- **Header:** `ATELIER KOVA` wordmark, `Fictional Studio` badge, and 5 navigation links.
- **Hero:** primary photo `hero-pavilion.webp` (`16:9`), contextual eyebrow, `Newsreader` `<h1>`, transparent fictional studio manifesto, and 2 CTAs (`Explore selected works`, `Start a conversation`).
- **Selected Projects:** filters `All (4)`, `Residential (2)`, `Cultural (2)`, `Interiors (2)` and 4 conceptual studies (**01 Monolith Residence**, **02 North Light Gallery**, **03 Travertine Courtyard House**, **04 Terracotta Pavilion**).
- **Technical Spec Sheet (`#kova-ficha`):** quick selector `01–04`, active work photograph, concise overview, and parameter list (`Typology`, `Site placement`, `Structural system`, `Materials`, `Daylight strategy`, `Record type`).
- **The Studio (`#kova-estudio`):** `estudio-pavilhao.webp` photo paired with copy on site reading, cross-ventilation, and material honesty.
- **Process (`#kova-processo`):** `01 Site Reading & Placement`, `02 Massing & Daylight Study`, `03 Integrated Executive Design`, `04 Detailing & Site Supervision`.
- **Services (`#kova-servicos`):** `Residential Architecture`, `Cultural Spaces & Pavilions`, `Interiors & Architectural Millwork`.
- **Contact (`#kova-contato`):** accessible form (`Full name`, `Reply email`, `Project typology`, `Site or brief overview`) with local validation and no external submission.
- **Footer:** `#181816` charcoal surface, quick navigation, fictional studio notice, and a single-line photography credits disclosure referencing `public/atelier-kova/CREDITS.md`.

## 7. Visual Direction and Photography Curation
- **Concept:** Printed architecture monograph (mineral paper surfaces, crisp `1px` hairlines, square `0px` corners).
- **Photography:** 6 optimized local `.webp` assets (`< 210 KB` each) sourced from public domain / Creative Commons architectural photography (`CREDITS.md`), replacing legacy SVG placeholders (`DEC-002`).

## 8. Design Tokens
| Token | Value | Primary Use |
| :--- | :--- | :--- |
| `--kova-bg` | `#F7F5F0` | Primary alabaster background |
| `--kova-band` | `#EFECE4` | Alternating bands and form surface |
| `--kova-ink` | `#181816` | Primary ink, primary buttons, and footer |
| `--kova-muted` | `#5C5952` | Secondary copy and spec sheet labels |
| `--kova-line` | `#DDD7CB` | Structural `1px` hairlines |
| `--kova-clay` | `#8B5E3C` | Eyebrows, index numerals, and `:focus-visible` |

## 9. Component Architecture and Progressive Layers
- **HTML Blocks (`htmlStep 1..6`):** `1` `<main>`, `2` `<header>`, `3` `<nav>` (5 links), `4` Hero, `5` Projects + Spec Sheet + Studio + Process + Services + Contact, `6` `<footer>`.
- **CSS Layers (`cssStep 1..8`):** `.css-typography` → `.css-colors` → `.css-spacing` → `.css-layout` → `.css-backgrounds` → `.css-images` → `.css-buttons` → `.css-polish`.

## 10. Breakpoints and Responsive Strategy
- **Desktop (`>= 1024px`):** alternating `7fr / 5fr` project grid, two-column editorial sections, and full horizontal navigation.
- **Tablet (`768px`):** fluid container preserving readability and contrast without table or card overflow.
- **Mobile (`375px`):** single-column layout (`1fr`), `16px` horizontal padding, `>= 44px` touch targets, and a collapsible `Menu` button + vertical drawer (`DEC-004`).

## 11. Accessibility and Performance Requirements
- Single `<h1>` in the Hero; sequential headings (`<h2>`, `<h3>`); explicit `<label htmlFor>` on all inputs; `aria-pressed` on filters; `aria-expanded` on the mobile menu and credits drawer; `tabular-nums` on indices and counters; explicit `width`/`height` and below-the-fold `loading="lazy"` on images.

## 12. Multi-Agent Execution Phases
1. **Planning (`Orchestrator`)**: reads `skills/planejamento/SKILL.md`, creates `PROJECT.md`, `PLAN.md`, `TASKS.md`, and `task-001.md`.
2. **Architecture (`Architect`)**: reads `skills/direcao-de-arte/SKILL.md`, defines `ARCHITECTURE.md` and `DEC-001`–`DEC-003`.
3. **Semantic HTML (`Developer`)**: reads `skills/html-semantico/SKILL.md` and `skills/acessibilidade/SKILL.md`, builds `HTML 1/6 → 6/6`.
4. **Progressive CSS (`Developer`)**: reads `skills/css-responsivo/SKILL.md`, applies `CSS 1/8 → 8/8` and `.webp` photography.
5. **Audit (`Auditor`)**: reads `skills/auditoria-qa/SKILL.md`, inspects `1280px` and `375px`, and logs `AUD-001`.
6. **Fix & Revalidation (`Developer` + `Auditor`)**: applies `DEC-004`, revalidates `375px`, and publishes `DELIVERY_SUMMARY.md`.

## 13. Tasks, Dependencies, and Acceptance Criteria
See the complete execution matrix and live status in [TASKS.md](atelier-kova/TASKS.md).

## 14. Mapped Risks and Validation Plan
- **Risk 1 (`375px` overflow):** 5 links using `white-space: nowrap` exceed the mobile header width; mitigated with a dedicated audit and collapse at `<= 600px` / `.kova-viewport-mobile`.
- **Risk 2 (Docs vs. code drift):** prevented by keeping [PLAN.md](atelier-kova/PLAN.md), [ARCHITECTURE.md](atelier-kova/ARCHITECTURE.md), and `AtelierKovaSite.tsx` bound to the same 5-link and 4-work contract.
- **Validation:** visual inspection at `1280px` and `375px`, `scrollWidth <= clientWidth` check, keyboard navigation (`Tab`/`Enter`), and WCAG AA contrast.
