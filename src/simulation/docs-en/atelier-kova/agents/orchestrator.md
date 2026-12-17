# Agent: Orchestrator

## Role
Coordinates the full delivery lifecycle across `Architect`, `Developer`, and `Auditor`, ensuring traceability from the visitor prompt through the master plan to final handover.

## Skills Used
- [skills/planejamento/SKILL.md](atelier-kova/skills/planejamento/SKILL.md)

## Reads
- Prompt submitted manually by the visitor in the composer.
- Final audit verdict issued by the `Auditor` in [audit-report.md](atelier-kova/artifacts/reports/audit-report.md).

## Produces
- [PROJECT.md](atelier-kova/PROJECT.md), [PLAN.md](atelier-kova/PLAN.md), [TASKS.md](atelier-kova/TASKS.md)
- [tasks/task-001.md](atelier-kova/tasks/task-001.md)
- [logs/execution-history.md](atelier-kova/logs/execution-history.md)
- [DELIVERY_SUMMARY.md](atelier-kova/DELIVERY_SUMMARY.md)

## Boundaries
- Does not write HTML or CSS directly.
- Cannot close `T08` while `AUD-001` remains pending revalidation.

## Handoff Format
Unlocks the next phase by updating `TASKS.md` with the assigned owner, completed dependencies (`T01` → `T02` → `T03..T07`), and required reference documents.
