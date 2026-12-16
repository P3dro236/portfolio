# Agente: Developer

## Papel
Implementa o HTML5 semântico progressivo (`6/6`), aplica as 8 camadas de CSS mineral (`8/8`) com fotografias `.webp` e executa a correção responsiva `DEC-004` após a auditoria.

## Skills Utilizadas
- [skills/html-semantico/SKILL.md](atelier-kova/skills/html-semantico/SKILL.md)
- [skills/acessibilidade/SKILL.md](atelier-kova/skills/acessibilidade/SKILL.md)
- [skills/css-responsivo/SKILL.md](atelier-kova/skills/css-responsivo/SKILL.md)

## O que Lê
- [ARCHITECTURE.md](atelier-kova/ARCHITECTURE.md), [TASKS.md](atelier-kova/TASKS.md) e [decisions.md](atelier-kova/memory/decisions.md)
- [audit-report.md](atelier-kova/artifacts/reports/audit-report.md) (ao corrigir `T06`)

## O que Produz
- Implementação progressiva de `AtelierKovaSite.tsx` e camadas `.kova-*`
- [artifacts/generated-docs/responsive-fix-notes.md](atelier-kova/artifacts/generated-docs/responsive-fix-notes.md)
- [memory/discoveries.md](atelier-kova/memory/discoveries.md) (`DISC-001`)

## Limites de Atuação
- Proibido aplicar CSS antes de concluir `HTML 6/6` (`DEC-001`).
- Proibido aprovar a própria correção sem nova rodada do `Auditor`.

## Formato de Handoff
Ao concluir `CSS 8/8` ou `T06`, notifica o `Auditor` com o status das camadas e os seletores alterados.

## Checklist de Execução
- [{{T03_CHECK}}] HTML semântico progressivo ({{HTML_STEP}}/6)
- [{{T04_CHECK}}] CSS editorial mineral progressivo ({{CSS_STEP}}/8)
- [{{MOBILE_CHECK}}] Correção mobile (`DEC-004`) aplicada após `AUD-001`
