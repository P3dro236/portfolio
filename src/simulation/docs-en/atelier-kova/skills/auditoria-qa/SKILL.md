---
name: auditoria-qa
description: Executes independent responsiveness (1280px and 375px), semantic integrity, photography, and touch-target QA checks, issuing a reproducible report and post-fix verdict.
---

# Skill: Technical Audit and Responsive QA

## When to Use
Activate this skill during `auditing` (`Auditor`), immediately after `CSS 8/8`, and again during `correcting` to revalidate the `Developer`'s fix.

## Required Inputs
- `atelier-kova/PLAN.md` and `atelier-kova/ARCHITECTURE.md` (expected contracts).
- Rendered build inside the simulated browser at `1280px` (desktop) and `375px` (mobile).

## Operational Steps
1. **Desktop inspection (`1280px`)**: verify loading of all 6 `.webp` photographs, working typology filters, spec sheet switching, and 5-link header alignment.
2. **Mobile inspection (`375px`)**: switch the viewport to `375px` and measure horizontal overflow (`scrollWidth <= 375px`), typography legibility, and touch targets (`>= 44×44px`).
3. **Log finding (`AUD-001`)**: document the issue, exact reproduction steps, CSS root cause, proposed diff, and severity in `artifacts/reports/audit-report.md` and `memory/discoveries.md`.
4. **Revalidation (`T07`)**: after the `Developer` applies the fix, test opening and closing the mobile drawer and confirm `0` horizontal overflow before approving.

## Non-Negotiable Rules
- **Verdict independence**: the `Auditor` never edits production code; it logs reproducible evidence and blocks `T08` until remediation is verified.
- **Mandatory reproducibility**: every finding must specify test conditions, root cause, and an objective acceptance criterion.

## Code and Report Examples (Right vs. Wrong)

```markdown
<!-- WRONG: generic remark without root cause or acceptance criterion -->
The mobile menu looks broken on phones. Please fix.

<!-- RIGHT: structured finding with reproduction, root cause, and acceptance check -->
- ID: AUD-001 | Severity: HIGH
- Reproduction: switch viewport to 375px after CSS 8/8; inspect .kova-nav-list in header.
- Root cause: 5 links with white-space: nowrap exceed 375px.
- Acceptance check: scrollWidth === 375px and Menu button >= 44x44px.
```

## Verification Checklist
- [ ] Desktop `1280px` verified clean with all 6 `.webp` photographs loaded.
- [ ] Mobile `375px` measured both before and after `DEC-004`.
- [ ] 100% alignment confirmed across `PLAN.md`, `ARCHITECTURE.md`, and rendered HTML.

## Definition of Done
`audit-report.md` updated to `APPROVED POST-FIX` with zero open critical or high-severity findings.

## Common Pitfalls
- **Approving just because desktop looks clean**: header and form regressions happen primarily below `400px`.
- **Closing without retesting the fix**: drawer open/close state and `44px` mobile link targets must be re-verified after remediation.
