# TASKS.md — Plano de Execução Coordenado

| ID | Descrição | Responsável | Dep. | Prioridade | Status | Resultado Esperado |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **T01** | Ler skill de planejamento e gerar contexto | Orchestrator | — | Alta | {{T01_STATUS}} | [PROJECT.md](atelier-kova/PROJECT.md) e [PLAN.md](atelier-kova/PLAN.md) criados |
| **T02** | Definir arquitetura, tokens e ADRs (`DEC-001`–`DEC-003`) | Architect | T01 | Alta | {{T02_STATUS}} | [ARCHITECTURE.md](atelier-kova/ARCHITECTURE.md) e [decisions.md](atelier-kova/memory/decisions.md) |
| **T03** | Construir estrutura HTML5 semântica (`6/6`) | Developer | T02 | Alta | {{T03_STATUS}} | DOM completo (`{{HTML_STEP}}/6`) sem CSS |
| **T04** | Aplicar CSS mineral progressivo e fotos WebP (`8/8`) | Developer | T03 | Alta | {{T04_STATUS}} | Camadas visuais (`{{CSS_STEP}}/8`) ativas |
| **T05** | Auditar responsividade em `1280px` e `375px` | Auditor | T04 | Crítica | {{T05_STATUS}} | [audit-report.md](atelier-kova/artifacts/reports/audit-report.md) emitido |
| **T06** | Corrigir overflow dos 5 links no header `375px` | Developer | T05 | Crítica | {{T06_STATUS}} | Botão `Menu` `44×44px` + gaveta sem estouro |
| **T07** | Revalidar `375px` e registrar lições aprendidas | Auditor | T06 | Crítica | {{T07_STATUS}} | Parecer `APROVADO PÓS-CORREÇÃO` |
| **T08** | Consolidar entrega e gerar resumo executivo | Orchestrator | T07 | Alta | {{T08_STATUS}} | [DELIVERY_SUMMARY.md](atelier-kova/DELIVERY_SUMMARY.md) e logs fechados |

[[CHANGED]]
**Status do Plano:** {{PLAN_SUMMARY}}
[[/CHANGED]]
