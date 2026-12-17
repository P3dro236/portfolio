---
name: css-responsivo
description: Applies progressive editorial styling across 8 layers for Atelier Kova, delivering an asymmetric grid, stable photographic ratios, and zero-overflow responsiveness down to 375px.
---

# Skill: Responsive CSS and Mineral Editorial System

## When to Use
Load this skill **only after** `HTML 6/6` is complete (`DEC-001`), when the **Developer** begins progressive styling (`.css-typography` through `.css-polish`) or addresses layout defects filed by the **Auditor**.

## Required Inputs
- `atelier-kova/PLAN.md` (sections 7, 8, 9, and 10 — tokens, asymmetric grid, and breakpoints).
- `atelier-kova/ARCHITECTURE.md` (`.kova-*` class tree and 5-link header contract).
- `atelier-kova/memory/decisions.md` (`DEC-001`, `DEC-002`, and `DEC-003`).

## Operational Steps
1. **Layer 1 (`.css-typography`)**: apply `Newsreader` to headings (`h1–h3`) with `letter-spacing: -0.02em`, `Plus Jakarta Sans` to body copy, and `font-variant-numeric: tabular-nums` to index numerals (`01–04`) and filter counts.
2. **Layer 2 (`.css-colors`)**: replace raw white background with alabaster (`#F7F5F0`), primary text with charcoal (`#181816`), secondary copy with `#5C5952`, and eyebrows/focus accents with clay (`#8B5E3C`).
3. **Layer 3 (`.css-spacing`)**: reset raw HTML spacing and establish vertical section rhythm (`38px` desktop) plus symmetric container padding (`24px` desktop / `16px` at `375px`).
4. **Layer 4 (`.css-layout`)**: lay out `.kova-header-inner` as horizontal flex, `.kova-projects-grid` as an asymmetric 12-column editorial grid (`span 7 / span 5` and `span 5 / span 7`), and `.kova-spec-grid` in two columns.
5. **Layer 5 (`.css-backgrounds`)**: apply the mineral surface `#EFECE4` to alternating bands, crisp `1px solid #DDD7CB` rules, and the inverted `#181816` footer.
6. **Layer 6 (`.css-images`)**: hide text slots `[img: ...]` and reveal `.webp` photographs with explicit `aspect-ratio` (`16 / 9` Hero; `16 / 10`, `3 / 4`, and `4 / 3` project cards) and `object-fit: cover`.
7. **Layer 7 (`.css-buttons`)**: style CTAs, filters (`[aria-pressed]`), and form controls with `>= 44px` minimum height, crisp square corners (`border-radius: 0`), and `1px` borders.
8. **Layer 8 (`.css-polish` + `375px`)**: add restrained hover micro-transitions (`transform: scale(1.025)` clipped by `overflow: hidden` on interactive photos) and collapse primary navigation at `<= 600px` / `.kova-viewport-mobile`.

## Non-Negotiable Rules
- **Zero generic styling**: no decorative gradients, diffuse `box-shadow`, rounded corners on cards/photos, or colors outside the mineral tokens.
- **Photographic integrity**: never stretch images; every `.kova-media-slot` defines `overflow: hidden` and an explicit `aspect-ratio` before loading.
- **Strict width at `375px`**: `scrollWidth` inside `.kova-viewport-mobile` must never exceed `375px` in any state.
- **Touch targets**: filter buttons, mobile menu toggle, drawer links, and form submit button must preserve `min-height: 44px` and `min-width: 44px`.

## Code Examples (Right vs. Wrong)

### 1. Header Navigation at `375px`
```css
/* WRONG: keeping 5 inline links with nowrap overflows 375px (causes AUD-001) */
.kova-header-inner {
  display: flex;
  justify-content: space-between;
}
.kova-nav-list {
  display: flex;
  gap: 20px;
  white-space: nowrap;
}

/* RIGHT: hide horizontal list on mobile and show Menu button >= 44x44px + vertical drawer */
.kova-viewport-mobile .kova-nav-list {
  display: none;
}
.kova-viewport-mobile .kova-mobile-toggle {
  display: block;
}
.kova-viewport-mobile .kova-mobile-drawer a {
  display: flex;
  align-items: center;
  min-height: 44px;
  border-bottom: 1px solid #ddd7cb;
}
```

### 2. Editorial Projects Grid (Avoiding Repetitive Cards)
```css
/* WRONG: uniform columns with rounded cards and SaaS template shadows */
.kova-projects-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

/* RIGHT: alternating 7/5 and 5/7 rhythm across 12 columns, square edges, hairline rules */
.kova-projects-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 28px 20px;
}
.kova-span-wide {
  grid-column: span 7;
}
.kova-span-narrow {
  grid-column: span 5;
}
```

## Verification Checklist
- [ ] All 8 `.css-*` layers compose cumulatively without breaking earlier stages.
- [ ] Projects grid alternates `7/5` and `5/7` proportions on desktop and collapses to `1fr` at `375px`.
- [ ] All 5 links (`Projects`, `Studio`, `Process`, `Services`, `Contact`) expose `:hover` and `:focus-visible` states with `>= 4.5:1` contrast.
- [ ] No horizontal element creates a lateral scrollbar at `375px`.
- [ ] Transitions respect `@media (prefers-reduced-motion: reduce)`.

## Definition of Done
`CSS 8/8` applied, `.webp` photography framed with zero CLS, filters and spec sheet operable via pointer and keyboard, and responsive inspection at `1280px` and `375px` approved by the **Auditor** with no critical or high-severity findings.

## Common Pitfalls
- **Ignoring actual container width**: relying only on `@media (max-width: 600px)` fails when the simulated browser emulates `375px` inside a `1440px` desktop viewport; always pair `@container (max-width: 600px)` with `.kova-viewport-mobile`.
- **Low-contrast text over bright photos**: placing white headlines directly over bright sky in the Hero drops contrast below `3:1`; anchor editorial copy on the solid alabaster surface.
