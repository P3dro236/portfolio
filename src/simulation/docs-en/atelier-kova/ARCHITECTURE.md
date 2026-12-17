# ARCHITECTURE.md — Application Architecture

## Section Structure and Hierarchy
1. **Header (`.kova-header`)**: `ATELIER KOVA` wordmark, `Fictional Studio` label, and **5-link navigation** (`Projects`, `Studio`, `Process`, `Services`, `Contact`).
2. **Editorial Hero (`.kova-hero`)**: `hero-pavilion.webp` (`16:9`) photograph above an asymmetric typographic layout (`1.2fr 0.8fr`) with studio manifesto and 2 in-page scroll CTAs.
3. **Selected Projects (`#kova-projetos`)**: typology filters (`All`, `Residential`, `Cultural`, `Interiors`) and an asymmetric 12-column grid (`span 7 / span 5` and `span 5 / span 7`) showcasing 4 conceptual studies.
4. **Technical Spec Sheet (`#kova-ficha`)**: `01–04` selector, work photograph, and definition list (`<dl>`) detailing site placement, structural system, materials, and daylight strategy.
5. **The Studio (`#kova-estudio`)**: `1.05fr 0.95fr` grid pairing `estudio-pavilhao.webp` with the construction philosophy and transparency note.
6. **Process (`#kova-processo`)**: 4 numbered stages (`01–04`) formatted with `tabular-nums`.
7. **Services (`#kova-servicos`)**: 3 technical practice areas in hairline-separated horizontal bands (`Residential Architecture`, `Cultural Spaces & Pavilions`, `Interiors & Architectural Millwork`).
8. **Contact (`#kova-contato`) & Footer (`.kova-footer`)**: accessible form with local validation (no external submission) and a charcoal footer with openly licensed photography credits.

## Progressive CSS Layering
```css
.raw-html-preview               /* HTML stage: pure semantic DOM without modern styling */
  .css-typography               /* 1/8: Newsreader + Plus Jakarta Sans + JetBrains Mono */
  .css-colors                   /* 2/8: Alabaster, Charcoal, and Clay/Umber */
  .css-spacing                  /* 3/8: Vertical rhythm and symmetric container padding */
  .css-layout                   /* 4/8: 1040px container, 12-col 7/5 grid, and sections */
  .css-backgrounds              /* 5/8: Mineral surface #EFECE4 and 1px hairlines */
  .css-images                   /* 6/8: Real local WebP photography (CREDITS.md) */
  .css-buttons                  /* 7/8: Square buttons >= 44px, filters, and form inputs */
  .css-polish                   /* 8/8: Subtle hover motion, focus-visible, and finishing */
```

## Design Tokens
| Token | Value | Application |
| :--- | :--- | :--- |
| Alabaster | `#F7F5F0` | Primary background |
| Mineral | `#EFECE4` | Alternating bands and form surface |
| Charcoal | `#181816` | Primary typography, primary buttons, and footer |
| Hairline | `#DDD7CB` | `1px` horizontal structural dividers |
| Clay / Umber | `#8B5E3C` | Eyebrows, index codes, and focus ring |

See the full specification in [PLAN.md](atelier-kova/PLAN.md) and architecture decisions in [decisions.md](atelier-kova/memory/decisions.md).
