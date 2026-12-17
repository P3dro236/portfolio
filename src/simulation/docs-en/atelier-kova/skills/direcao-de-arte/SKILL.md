---
name: direcao-de-arte
description: Defines the monographic architectural visual direction, mineral palette, asymmetric editorial grid, and curation of openly licensed WebP photography without visual clichés.
---

# Skill: Mineral Editorial Art Direction

## When to Use
Activate this skill during the specification phase (`Architect`), immediately after planning and before any HTML or CSS code is generated.

## Required Inputs
- `atelier-kova/PLAN.md` (sections 1–7).
- Verified catalog of openly licensed photography in `public/atelier-kova/CREDITS.md`.

## Operational Steps
1. **5-line visual brief**: define Product, Character (mineral, precise, quiet), Reference (printed architecture monograph), Palette (`#F7F5F0`, `#EFECE4`, `#181816`, `#8B5E3C`), and Layout Anchor (full-bleed Hero + asymmetric project grid).
2. **Replace generic illustrations with real photography**: map 6 local `.webp` assets (`hero-pavilion.webp`, `proj-monolito.webp`, `proj-galeria.webp`, `proj-patio.webp`, `proj-terracota.webp`, `estudio-pavilhao.webp`) sharing consistent natural daylight.
3. **Break uniform card rows**: alternate `span 7` (`16:10`) and `span 5` (`3:4` / `4:3`) proportions in the projects section, avoiding repetitive card grids.
4. **Log tokens and ADRs**: record visual decisions in `ARCHITECTURE.md` and `memory/decisions.md` (`DEC-002` and `DEC-003`).

## Non-Negotiable Rules
- **Zero template clichés**: no decorative gradients, neon glows, rounded corners on photos/buttons, or diffuse drop shadows.
- **Photographic legibility**: never place body copy directly over bright or busy photographic areas without a solid supporting surface.
- **Mandatory credits**: every `.webp` photograph must be attributed in `public/atelier-kova/CREDITS.md` and in the footer disclosure.

## Code Examples (Right vs. Wrong)

```css
/* WRONG: generic SaaS template card with gradient, rounded corners, and heavy shadow */
.kova-card {
  border-radius: 16px;
  background: linear-gradient(135deg, #ffffff, #e5e7eb);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.16);
}

/* RIGHT: crisp mineral surface, square corners, and 1px hairline divider */
.kova-project-item {
  border-top: 1px solid #ddd7cb;
  border-radius: 0;
  padding-top: 16px;
}
```

## Verification Checklist
- [ ] Palette strictly constrained to the 6 mineral tokens defined in `PLAN.md`.
- [ ] Typography pairing editorial serif (`Newsreader`), UI sans (`Plus Jakarta Sans`), and monospace (`JetBrains Mono` with `tabular-nums`).
- [ ] All 6 `.webp` photographs documented with author and license.

## Definition of Done
`ARCHITECTURE.md`, `memory/project-context.md`, and `memory/decisions.md` (`DEC-001`–`DEC-003`) finalized and handed off to the `Developer`.

## Common Pitfalls
- **Mixing night and daylight lighting arbitrarily**: breaks editorial cohesion between the Hero and selected works.
- **Omitting `aspect-ratio` on media frames**: triggers Cumulative Layout Shift (CLS) as photographs load.
