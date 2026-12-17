---
name: acessibilidade
description: Ensures WCAG 2.2 AA compliance across Atelier Kova with visible focus indicators, synchronized ARIA states, >= 44px touch targets, and prefers-reduced-motion support.
---

# Skill: Accessibility and Keyboard Operation

## When to Use
Activate this skill alongside HTML construction (`Developer`) and whenever reviewing interactive controls (filters, technical spec sheet, contact form, and mobile menu).

## Required Inputs
- `atelier-kova/PLAN.md` (section 11 — Accessibility Requirements).
- Interactive controls in `AtelierKovaSite.tsx`.

## Operational Steps
1. **Pressed and expanded states**: apply `aria-pressed` to typology filters and the `01–04` spec selector; apply `aria-expanded` to the mobile `Menu` toggle and the `View credits & licenses` button.
2. **Form feedback**: connect `role="status"` and `aria-live="polite"` to the local validation message in the contact form.
3. **Touch targets (`>= 44×44px`)**: enforce `44px` minimum height on CTAs, form fields, mobile drawer links, and filters on narrow viewports.
4. **Focus and contrast**: define `outline: 2px solid #8b5e3c; outline-offset: 2px` for `:focus-visible` and preserve `>= 4.5:1` contrast (`#181816` on `#F7F5F0` = `16.3:1`; `#5C5952` on `#F7F5F0` = `6.2:1`).

## Non-Negotiable Rules
- Never strip `:focus-visible` outlines without a high-contrast replacement.
- Every informative `<img>` must carry descriptive `alt` text without redundant prefixes like "image of".
- Under `prefers-reduced-motion: reduce`, hover transitions and smooth scrolling disable immediately.

## Code Examples (Right vs. Wrong)

```tsx
/* WRONG: filter button missing accessible state and silent feedback */
<button onClick={() => setCat('cultural')}>Cultural</button>
{msg && <div>{msg}</div>}

/* RIGHT: explicit aria-pressed and live status region for screen readers */
<button type="button" aria-pressed={activeCategory === 'cultural'} onClick={() => setCat('cultural')}>
  Cultural (2)
</button>
{formFeedback && (
  <p role="status" aria-live="polite" className="kova-form-feedback">
    {formFeedback}
  </p>
)}
```

## Verification Checklist
- [ ] Full keyboard navigation via `Tab` and `Shift+Tab` with zero focus traps.
- [ ] `aria-expanded` updates dynamically on the mobile menu and credits disclosure.
- [ ] Contrast `>= 4.5:1` across all body copy, labels, and buttons.

## Definition of Done
Every interactive control is fully keyboard-operable, announces its live state cleanly, and meets `>= 44×44px` touch target guidelines.

## Common Pitfalls
- **Omitting `type="button"` on non-submit buttons**: causes inner buttons to accidentally trigger form submission.
- **Using `placeholder` instead of `<label>`**: breaks screen reader association and disappears as soon as the user types.
