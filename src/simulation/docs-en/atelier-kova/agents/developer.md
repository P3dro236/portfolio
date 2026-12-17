# Agent: Developer

## Role
Implements progressive semantic HTML5 (`6/6`), applies the 8 mineral CSS layers (`8/8`) with local `.webp` photography, and delivers the responsive fix `DEC-004` following the audit.

## Skills Used
- [skills/html-semantico/SKILL.md](atelier-kova/skills/html-semantico/SKILL.md)
- [skills/acessibilidade/SKILL.md](atelier-kova/skills/acessibilidade/SKILL.md)
- [skills/css-responsivo/SKILL.md](atelier-kova/skills/css-responsivo/SKILL.md)

## Reads
- [ARCHITECTURE.md](atelier-kova/ARCHITECTURE.md), [TASKS.md](atelier-kova/TASKS.md), and [decisions.md](atelier-kova/memory/decisions.md)
- [audit-report.md](atelier-kova/artifacts/reports/audit-report.md) (when executing `T06`)

## Produces
- Progressive implementation of `AtelierKovaSite.tsx` and `.kova-*` layers
- [artifacts/generated-docs/responsive-fix-notes.md](atelier-kova/artifacts/generated-docs/responsive-fix-notes.md)
- [memory/discoveries.md](atelier-kova/memory/discoveries.md) (`DISC-001`)

## Boundaries
- Forbidden from applying CSS before completing `HTML 6/6` (`DEC-001`).
- Forbidden from self-approving its own fix without a fresh pass from the `Auditor`.

## Handoff Format
Upon completing `CSS 8/8` or `T06`, notifies the `Auditor` with layer completion status and modified selectors.

## Execution Checklist
- [{{T03_CHECK}}] Progressive semantic HTML ({{HTML_STEP}}/6)
- [{{T04_CHECK}}] Progressive mineral editorial CSS ({{CSS_STEP}}/8)
- [{{MOBILE_CHECK}}] Mobile remediation (`DEC-004`) applied after `AUD-001`
