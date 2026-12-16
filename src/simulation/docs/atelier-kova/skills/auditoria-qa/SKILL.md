---
name: auditoria-qa
description: Executa verificação independente de responsividade (1280px e 375px), integridade semântica, imagens e alvos táteis, emitindo relatório reproduzível e parecer pós-correção.
---

# Skill: Auditoria Técnica e QA Responsivo

## Quando Usar
Ative esta skill na fase `auditing` (`Auditor`), após `CSS 8/8`, e novamente na fase `correcting` para validar a correção do `Developer`.

## Entradas Necessárias
- `atelier-kova/PLAN.md` e `atelier-kova/ARCHITECTURE.md` (contratos esperados).
- Build renderizada no navegador simulado em `1280px` (desktop) e `375px` (mobile).

## Passo a Passo Operacional
1. **Inspeção Desktop (`1280px`)**: validar carregamento das 6 fotografias `.webp`, funcionamento dos filtros, troca de ficha técnica e alinhamento do cabeçalho de 5 links.
2. **Inspeção Mobile (`375px`)**: alternar viewport para `375px` e medir largura de conteúdo (`scrollWidth <= 375px`), legibilidade e alvos táteis (`>= 44×44px`).
3. **Registrar achado (`AUD-001`)**: documentar problema, passos exatos de reprodução, causa raiz no CSS, diff sugerido e severidade em `artifacts/reports/audit-report.md` e `memory/discoveries.md`.
4. **Revalidação (`T07`)**: após a correção do `Developer`, testar abertura e fechamento do menu móvel e confirmar `0` overflow horizontal antes de aprovar.

## Regras Inegociáveis
- **Independência de parecer**: o `Auditor` não edita código de produção; registra evidências e bloqueia `T08` até validar a correção.
- **Reprodutibilidade obrigatória**: todo achado deve conter condição de teste, causa raiz e critério objetivo de aprovação.

## Exemplos de Código (Certo vs. Errado)

```markdown
<!-- ERRADO: relato genérico sem causa nem verificação -->
O menu mobile ficou quebrado no celular. Favor arrumar.

<!-- CERTO: achado estruturado com reprodução, causa e critério -->
- ID: AUD-001 | Severidade: ALTA
- Reprodução: alternar viewport para 375px após CSS 8/8; observar .kova-nav-list no header.
- Causa: 5 links com white-space: nowrap excedem 375px.
- Critério de aceite: scrollWidth === 375px e botão Menu >= 44x44px.
```

## Checklist de Verificação
- [ ] Desktop `1280px` sem quebras e com todas as 6 fotos `.webp` carregadas.
- [ ] Mobile `375px` medido antes e depois da correção `DEC-004`.
- [ ] Coerência 100% confirmada entre `PLAN.md`, `ARCHITECTURE.md` e HTML renderizado.

## Critérios de Pronto (Definition of Done)
Relatório `audit-report.md` atualizado com status `APROVADO PÓS-CORREÇÃO` e zero pendências críticas ou altas.

## Erros Comuns
- **Aprovar apenas porque o desktop está limpo**: regressões de cabeçalho e formulários acontecem principalmente abaixo de `400px`.
- **Encerrar sem revalidar após o fix**: a correção do botão mobile precisa ter abertura da gaveta e links `44px` testados na prática.
