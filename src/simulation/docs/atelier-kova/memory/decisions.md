# Decisões Técnicas (ADRs)

### DEC-001 — Separação Estrita entre HTML e CSS
- **Contexto:** necessidade de comprovar evolução progressiva da semântica antes da camada visual.
- **Decisão:** montar 6 blocos HTML5 puros (`.raw-html-preview`) antes de ativar as 8 camadas `.css-*`.
- **Consequências:** toda seção precisa ser legível e operável sem CSS moderno.

### DEC-002 — Fotografias Arquitetônicas Reais em WebP Local e Créditos Abertos
- **Contexto:** ilustrações vetoriais abstratas não transmitem a materialidade de concreto, travertino e madeira esperada de um estúdio de arquitetura.
- **Decisão:** substituir as antigas placas SVG por **6 fotografias reais** em `.webp` armazenadas localmente em `public/atelier-kova/` (`hero-pavilion.webp`, `proj-monolito.webp`, `proj-galeria.webp`, `proj-patio.webp`, `proj-terracota.webp`, `estudio-pavilhao.webp`), sob licenças livres (CC0, CC BY 2.0/3.0, CC BY-SA 3.0/4.0), com atribuição registrada em `public/atelier-kova/CREDITS.md` e disclosure no rodapé.
- **Consequências:** zero dependência de CDN externo em runtime, `aspect-ratio` explícito para evitar CLS e transparência total sobre autoria das fotos.

### DEC-003 — Sistema Editorial Mineral sem Estética Genérica
- **Contexto:** evitar clichês de templates SaaS (gradientes, sombras neon e cards idênticos).
- **Decisão:** adotar paleta mineral (`#F7F5F0`, `#EFECE4`, `#181816`, `#8B5E3C`), cantos retos (`0px`), divisórias de `1px` e grade assimétrica `7/5` + `5/7`.{{DEC_004_BLOCK}}
