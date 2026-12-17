---
name: planejamento
description: Guides requirements gathering, scope framing, and task decomposition with verifiable acceptance criteria before any architecture or code is written.
---

# Skill: Coordinated Planning and Task Decomposition

## When to Use
Activate this skill at the **very start** of execution (`Orchestrator`), upon receiving a visitor prompt and before unlocking the `Architect` or `Developer`.

## Required Inputs
- Original visitor prompt (captured and preserved in `atelier-kova/tasks/task-001.md`).
- Demonstration environment constraints (100% local execution, no backend, and no external calls).

## Operational Steps
1. **Interpret the actual goal**: separate functional requirements (sections, filters, spec sheet, contact form) from authenticity constraints (never fabricate awards or real clients).
2. **Lock the navigation contract**: fix the exact link list (`Projects`, `Studio`, `Process`, `Services`, `Contact`) so `PLAN.md`, `ARCHITECTURE.md`, and HTML never diverge.
3. **Author `PROJECT.md` and `PLAN.md`**: document problem statement, audience, out-of-scope boundaries, design tokens, breakpoints, and risks.
4. **Break down `TASKS.md` (`T01–T08`)**: establish explicit dependencies across skill reading, HTML, CSS, `375px` audit, and remediation.

## Non-Negotiable Rules
- **Single source of truth**: the sitemap in `PLAN.md` must match the implemented `<nav>` links word for word.
- **Fictional transparency**: every editorial piece must make clear that Atelier Kova is a fictional conceptual studio.
- **Release gate**: `T08` cannot be marked complete until `AUD-001` receives an `APPROVED POST-FIX` verdict.

## Code and Specification Examples (Right vs. Wrong)

```markdown
<!-- WRONG: vague task with no verifiable acceptance criterion or dependency -->
- Make the architecture studio website look nice and responsive.

<!-- RIGHT: atomic task with owner, dependency, and objective acceptance criterion -->
| T06 | Fix 5-link horizontal overflow in 375px header | Developer | T05 | Critical | 44x44px Menu button + scrollWidth <= 375px |
```

## Verification Checklist
- [ ] `PROJECT.md` and `PLAN.md` created before the architecture phase begins.
- [ ] 5-link navigation contract locked and handed off to `Architect`.
- [ ] `T01–T08` matrix completed with explicit dependencies and objective acceptance criteria.

## Definition of Done
Initial planning documentation (`PROJECT.md`, `PLAN.md`, `TASKS.md`, `task-001.md`) saved and formal handoff issued to the `Architect`.

## Common Pitfalls
- **Starting HTML before locking the plan**: introduces drift between navigation labels (`Services` vs. `Process`) and causes rework across sections.
- **Fabricating vanity metrics**: inserting fake square-footage figures or awards undermines the technical credibility of the demonstration.
