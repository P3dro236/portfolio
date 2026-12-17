# TASKS.md — Coordinated Execution Matrix

| ID | Description | Owner | Dep. | Priority | Status | Expected Outcome |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **T01** | Read planning skill and generate project context | Orchestrator | — | High | {{T01_STATUS}} | [PROJECT.md](atelier-kova/PROJECT.md) and [PLAN.md](atelier-kova/PLAN.md) created |
| **T02** | Define architecture, tokens, and ADRs (`DEC-001`–`DEC-003`) | Architect | T01 | High | {{T02_STATUS}} | [ARCHITECTURE.md](atelier-kova/ARCHITECTURE.md) and [decisions.md](atelier-kova/memory/decisions.md) |
| **T03** | Build semantic HTML5 structure (`6/6`) | Developer | T02 | High | {{T03_STATUS}} | Complete semantic DOM (`{{HTML_STEP}}/6`) without CSS |
| **T04** | Apply progressive mineral CSS and WebP photos (`8/8`) | Developer | T03 | High | {{T04_STATUS}} | Visual layers (`{{CSS_STEP}}/8`) active |
| **T05** | Audit responsiveness at `1280px` and `375px` | Auditor | T04 | Critical | {{T05_STATUS}} | [audit-report.md](atelier-kova/artifacts/reports/audit-report.md) issued |
| **T06** | Fix 5-link horizontal overflow in `375px` header | Developer | T05 | Critical | {{T06_STATUS}} | `44×44px` `Menu` button + vertical drawer without overflow |
| **T07** | Revalidate `375px` and record lessons learned | Auditor | T06 | Critical | {{T07_STATUS}} | Verdict `APPROVED POST-FIX` |
| **T08** | Consolidate delivery and publish executive summary | Orchestrator | T07 | High | {{T08_STATUS}} | [DELIVERY_SUMMARY.md](atelier-kova/DELIVERY_SUMMARY.md) and logs finalized |

[[CHANGED]]
**Plan Status:** {{PLAN_SUMMARY}}
[[/CHANGED]]
