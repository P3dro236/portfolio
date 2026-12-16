---
name: css-responsivo
description: Aplica estilização editorial progressiva em 8 camadas para o Atelier Kova, garantindo grade assimétrica, proporção fotográfica estável e responsividade sem overflow até 375px.
---

# Skill: CSS Responsivo e Sistema Editorial Mineral

## Quando Usar
Carregue esta skill **somente após** a conclusão integral da etapa `HTML 6/6` (`DEC-001`), quando o agente **Developer** iniciar a estilização progressiva (`.css-typography` a `.css-polish`) ou corrigir apontamentos de layout emitidos pelo **Auditor**.

## Entradas Necessárias
- `atelier-kova/PLAN.md` (seções 7, 8, 9 e 10 — tokens, grade assimétrica e breakpoints).
- `atelier-kova/ARCHITECTURE.md` (árvore de classes `.kova-*` e contrato de 5 links no cabeçalho).
- `atelier-kova/memory/decisions.md` (`DEC-001`, `DEC-002` e `DEC-003`).

## Passo a Passo Operacional
1. **Camada 1 (`.css-typography`)**: aplicar `Newsreader` nos títulos (`h1–h3`) com `letter-spacing: -0.02em`, `Plus Jakarta Sans` no corpo e `font-variant-numeric: tabular-nums` em códigos (`01–04`) e contadores de filtro.
2. **Camada 2 (`.css-colors`)**: substituir fundo branco bruto por alabastro (`#F7F5F0`), texto principal por carvão (`#181816`), texto secundário por `#5C5952` e sobretítulos/foco por argila (`#8B5E3C`).
3. **Camada 3 (`.css-spacing`)**: zerar padding legado do HTML bruto e estabelecer ritmo vertical de seção (`38px` desktop) e container com respiro lateral simétrico (`24px` desktop / `16px` em `375px`).
4. **Camada 4 (`.css-layout`)**: estruturar `.kova-header-inner` em flex horizontal, `.kova-projects-grid` em grade editorial assimétrica de 12 colunas (`span 7 / span 5` e `span 5 / span 7`) e `.kova-spec-grid` em duas colunas.
5. **Camada 5 (`.css-backgrounds`)**: aplicar superfície mineral `#EFECE4` nas faixas alternadas, bordas secas `1px solid #DDD7CB` e rodapé invertido `#181816`.
6. **Camada 6 (`.css-images`)**: ocultar placeholders textuais `[img: ...]` e revelar fotografias `.webp` com `aspect-ratio` explícito (`16 / 9` no Hero, `16 / 10`, `3 / 4` e `4 / 3` na grade de obras) e `object-fit: cover`.
7. **Camada 7 (`.css-buttons`)**: estilizar CTAs, filtros (`[aria-pressed]`) e controles de formulário com altura mínima `44px`, cantos retos (`border-radius: 0`) e bordas de `1px`.
8. **Camada 8 (`.css-polish` + `375px`)**: adicionar microtransições de hover (`transform: scale(1.025)` contido em `overflow: hidden` nas fotos clicáveis) e colapsar a navegação principal em viewports `<= 600px` / `.kova-viewport-mobile`.

## Regras Inegociáveis
- **Zero estética genérica**: proibidos gradientes decorativos, `box-shadow` difuso, `border-radius` arredondado em cards/fotos e cores fora dos tokens minerais.
- **Integridade da fotografia**: nunca distorcer imagens; toda moldura `.kova-media-slot` define `overflow: hidden` e `aspect-ratio` próprio antes do carregamento.
- **Largura estrita em `375px`**: `scrollWidth` em `.kova-viewport-mobile` não pode exceder `375px` em nenhum estado.
- **Alvos de toque**: botões de filtro, toggle do menu mobile, links da gaveta e botão do formulário devem manter `min-height: 44px` e `min-width: 44px`.

## Exemplos de Código (Certo vs. Errado)

### 1. Navegação do Cabeçalho em `375px`
```css
/* ERRADO: manter 5 links inline sem quebra nem colapso estoura 375px (causa AUD-001) */
.kova-header-inner {
  display: flex;
  justify-content: space-between;
}
.kova-nav-list {
  display: flex;
  gap: 20px;
  white-space: nowrap;
}

/* CERTO: ocultar lista horizontal no mobile e exibir botão Menu >= 44x44px + drawer vertical */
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

### 2. Grade Editorial de Projetos (Evitando Cards Repetidos)
```css
/* ERRADO: colunas iguais com cards arredondados e sombra de template SaaS */
.kova-projects-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

/* CERTO: ritmo assimétrico 7/5 e 5/7 em 12 colunas, cantos vivos e borda seca */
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

## Checklist de Verificação
- [ ] As 8 classes `.css-*` funcionam de forma cumulativa sem quebrar estágios anteriores.
- [ ] A grade de projetos alterna proporções (`7/5` e `5/7`) no desktop e colapsa para `1fr` em `375px`.
- [ ] Os 5 links (`Projetos`, `Estúdio`, `Processo`, `Serviços`, `Contato`) têm estado `:hover` e `:focus-visible` com contraste `>= 4.5:1`.
- [ ] Nenhum elemento horizontal gera barra de rolagem lateral em `375px`.
- [ ] Transições respeitam `@media (prefers-reduced-motion: reduce)`.

## Critérios de Pronto (Definition of Done)
Estilização `CSS 8/8` aplicada, fotografias `.webp` enquadradas sem CLS, filtros e ficha técnica operacionais por clique e teclado, e inspeção responsiva em `1280px` e `375px` aprovada pelo **Auditor** sem pendências críticas ou altas.

## Erros Comuns
- **Esquecer o container estreito real**: usar apenas `@media (max-width: 600px)` falha quando o navegador simulado emula `375px` dentro de um monitor desktop `1440px`; sempre combinar `@container (max-width: 600px)` e a classe explícita `.kova-viewport-mobile`.
- **Texto sobre fotografia clara sem contraste**: colocar título branco direto sobre céu claro no Hero reduz contraste abaixo de `3:1`; posicionar a chamada editorial sobre superfície sólida alabastro.
