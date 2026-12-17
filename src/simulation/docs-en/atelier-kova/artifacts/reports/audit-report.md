# Technical Audit Report — AUD-001

## Executive Summary
Independent audit conducted by the **Auditor** (following [auditoria-qa/SKILL.md](atelier-kova/skills/auditoria-qa/SKILL.md)) against the `CSS 8/8` build at `1280px` and `375px` viewports.

## Identified Defect (`AUD-001` · HIGH Severity)
- **Affected Criteria:** Mobile Responsiveness (`375px`) and Touch Target Size (`>= 44×44px`)
- **Summary:** The `.kova-header` triggers **horizontal overflow** at `375px` because all 5 navigation links remain laid out on a single row.

## Steps to Reproduce
1. Load the page with all `CSS 8/8` layers active.
2. Switch the simulated browser viewport to **`375px`**.
3. Inspect `.kova-header-inner` and `.kova-nav-list`: `Projects`, `Studio`, `Process`, `Services`, and `Contact` overflow past the right edge of the viewport (`scrollWidth > 375px`).

## Root Cause
`.kova-nav-list` applies `display: flex; white-space: nowrap; gap: 18px` without a collapse rule for `.kova-viewport-mobile` or `@container (max-width: 600px)`. Combined with the `ATELIER KOVA` wordmark, minimum width exceeds `375px`.

## Proposed Remediation (Diff)
```diff
-.raw-html-preview.kova-viewport-mobile .kova-nav-list {
-  display: flex;
-  white-space: nowrap;
-}
+.raw-html-preview.kova-viewport-mobile.kova-menu-fixed .kova-nav-list {
+  display: none;
+}
+.raw-html-preview.kova-viewport-mobile.kova-menu-fixed .kova-mobile-toggle {
+  display: block;
+}
+.raw-html-preview.kova-viewport-mobile.kova-menu-fixed .kova-mobile-toggle-btn {
+  min-width: 44px;
+  min-height: 44px;
+}
```

[[CHANGED]]
## Post-Fix Verification
- **Status:** {{AUDIT_STATUS}}
- **Evidence:** {{AUDIT_VERIFICATION}}
[[/CHANGED]]
