# Architecture Decision Records (ADRs)

### DEC-001 — Strict Separation Between HTML and CSS
- **Context:** need to demonstrate progressive semantic construction prior to applying the visual presentation layer.
- **Decision:** assemble 6 pure HTML5 blocks (`.raw-html-preview`) before activating the 8 progressive `.css-*` layers.
- **Consequences:** every section must remain readable and operable without modern CSS.

### DEC-002 — Real Local WebP Architectural Photography and Open Credits
- **Context:** abstract vector plates fail to convey the material presence of concrete, travertine, and timber expected from an architecture practice.
- **Decision:** replace legacy SVG plates with **6 real photographs** in `.webp` stored locally in `public/atelier-kova/` (`hero-pavilion.webp`, `proj-monolito.webp`, `proj-galeria.webp`, `proj-patio.webp`, `proj-terracota.webp`, `estudio-pavilhao.webp`), under open licenses (CC0, CC BY 2.0/3.0, CC BY-SA 3.0/4.0), with attribution logged in `public/atelier-kova/CREDITS.md` and disclosed in the footer.
- **Consequences:** zero external CDN dependency at runtime, explicit `aspect-ratio` preventing CLS, and full transparency on image authorship.

### DEC-003 — Mineral Editorial System Without Generic Clichés
- **Context:** avoid SaaS template tropes (decorative gradients, neon glow, and uniform card rows).
- **Decision:** adopt a mineral palette (`#F7F5F0`, `#EFECE4`, `#181816`, `#8B5E3C`), crisp square corners (`0px`), `1px` hairlines, and an asymmetric `7/5` + `5/7` project grid.{{DEC_004_BLOCK}}
