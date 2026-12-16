# ARCHITECTURE.md — Arquitetura da Aplicação

## Estrutura e Hierarquia das Seções
1. **Header (`.kova-header`)**: logotipo `ATELIER KOVA`, etiqueta `Estúdio Fictício` e navegação de **5 links** (`Projetos`, `Estúdio`, `Processo`, `Serviços`, `Contato`).
2. **Hero Editorial (`.kova-hero`)**: fotografia `hero-pavilion.webp` (`16:9`) acima de composição tipográfica assimétrica (`1.2fr 0.8fr`) com manifesto e 2 CTAs de rolagem interna.
3. **Projetos Selecionados (`#kova-projetos`)**: filtros por tipologia (`Todos`, `Residencial`, `Cultural`, `Interiores`) e grade assimétrica de 12 colunas (`span 7 / span 5` e `span 5 / span 7`) com 4 estudos conceituais.
4. **Ficha Técnica (`#kova-ficha`)**: seletor `01–04`, fotografia e lista de definição (`<dl>`) com implantação, estrutura, materialidade e insolação.
5. **O Estúdio (`#kova-estudio`)**: grade `1.05fr 0.95fr` com `estudio-pavilhao.webp` e método construtivo.
6. **Processo (`#kova-processo`)**: 4 etapas numeradas (`01–04`) em `tabular-nums`.
7. **Serviços (`#kova-servicos`)**: 3 frentes em faixas horizontais (`Arquitetura Residencial`, `Espaços Culturais e Pavilhões`, `Interiores e Marcenaria Arquitetônica`).
8. **Contato (`#kova-contato`) & Footer (`.kova-footer`)**: formulário completo com validação local (sem envio externo) e rodapé em carvão com créditos fotográficos licenciados.

## Organização de CSS Progressivo
```css
.raw-html-preview               /* Etapa HTML: DOM semântico puro sem estilização moderna */
  .css-typography               /* 1/8: Newsreader + Plus Jakarta Sans + JetBrains Mono */
  .css-colors                   /* 2/8: Alabastro, Carvão e Argila/Umber */
  .css-spacing                  /* 3/8: Ritmo vertical e margens simétricas */
  .css-layout                   /* 4/8: Container 1040px, grade 12col 7/5 e seções */
  .css-backgrounds              /* 5/8: Superfície mineral #EFECE4 e fios 1px */
  .css-images                   /* 6/8: Fotografias WebP reais (CREDITS.md) */
  .css-buttons                  /* 7/8: Botões retos >= 44px, filtros e formulário */
  .css-polish                   /* 8/8: Hover discreto, focus-visible e acabamento */
```

## Design Tokens
| Token | Valor | Aplicação |
| :--- | :--- | :--- |
| Alabastro | `#F7F5F0` | Fundo principal |
| Mineral | `#EFECE4` | Faixas alternadas e formulário |
| Carvão | `#181816` | Tipografia, botões primários e footer |
| Fio Seco | `#DDD7CB` | Divisórias horizontais de `1px` |
| Argila / Umber | `#8B5E3C` | Eyebrows, códigos e anel de foco |

Ver plano detalhado em [PLAN.md](atelier-kova/PLAN.md) e decisões técnicas em [decisions.md](atelier-kova/memory/decisions.md).
