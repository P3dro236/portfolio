---
name: direcao-de-arte
description: Define a direção visual monográfica de arquitetura, paleta mineral, grade editorial assimétrica e curadoria de fotografias WebP licenciadas sem clichês visuais.
---

# Skill: Direção de Arte Editorial Mineral

## Quando Usar
Ative esta skill durante a fase de especificação (`Architect`), imediatamente após o planejamento e antes da geração de código HTML/CSS.

## Entradas Necessárias
- `atelier-kova/PLAN.md` (seções 1–7).
- Catálogo de fotografias licenciadas verificadas em `public/atelier-kova/CREDITS.md`.

## Passo a Passo Operacional
1. **Brief em 5 linhas**: definir Produto, Caráter (*mineral, preciso, silencioso*), Referência (*monografia impressa de arquitetura*), Paleta (`#F7F5F0`, `#EFECE4`, `#181816`, `#8B5E3C`) e Âncora Visual (Hero fotográfico + grade assimétrica).
2. **Substituir ilustrações genéricas por fotografia real**: mapear 6 arquivos `.webp` locais (`hero-pavilion.webp`, `proj-monolito.webp`, `proj-galeria.webp`, `proj-patio.webp`, `proj-terracota.webp`, `estudio-pavilhao.webp`) com unidade de luz natural.
3. **Quebrar grades uniformes**: alternar proporções `span 7` (`16:10`) e `span 5` (`3:4` / `4:3`) na seção de projetos, eliminando fileiras de cards idênticos.
4. **Registrar tokens e ADRs**: documentar decisões em `ARCHITECTURE.md` e `memory/decisions.md` (`DEC-002` e `DEC-003`).

## Regras Inegociáveis
- **Zero estética de template**: proibidos gradientes decorativos, brilho neon, cantos arredondados em fotos/botões e sombras difusas.
- **Legibilidade fotográfica**: nunca colocar texto corrido diretamente sobre áreas claras ou ruidosas da fotografia sem superfície sólida de apoio.
- **Créditos obrigatórios**: toda imagem em `.webp` deve constar em `public/atelier-kova/CREDITS.md` e no disclosure do rodapé.

## Exemplos de Código (Certo vs. Errado)

```css
/* ERRADO: estética genérica com gradiente, borda arredondada e sombra pesada */
.kova-card {
  border-radius: 16px;
  background: linear-gradient(135deg, #ffffff, #e5e7eb);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.16);
}

/* CERTO: superfície mineral seca, cantos vivos e fio divisório de 1px */
.kova-project-item {
  border-top: 1px solid #ddd7cb;
  border-radius: 0;
  padding-top: 16px;
}
```

## Checklist de Verificação
- [ ] Paleta restrita aos 6 tokens minerais definidos em `PLAN.md`.
- [ ] Tipografia combinando serifada editorial (`Newsreader`), sans (`Plus Jakarta Sans`) e mono (`JetBrains Mono` com `tabular-nums`).
- [ ] Todas as 6 fotografias `.webp` com autor e licença registrados.

## Critérios de Pronto (Definition of Done)
`ARCHITECTURE.md`, `memory/project-context.md` e `memory/decisions.md` (`DEC-001`–`DEC-003`) completos e entregues ao `Developer`.

## Erros Comuns
- **Misturar luz noturna e diurna sem critério**: rompe a coesão editorial entre o Hero e as obras selecionadas.
- **Esquecer `aspect-ratio` nas molduras**: causa deslocamento de layout (CLS) enquanto as imagens carregam.
