---
name: html-semantico
description: Structures the complete HTML5 document for Atelier Kova across 6 progressive blocks before any CSS styling, ensuring proper landmarks, labeled forms, and strict heading hierarchy.
---

# Skill: Progressive Semantic HTML5

## When to Use
Activate this skill during `html_building` (`Developer`), after receiving `ARCHITECTURE.md` and before applying any `.css-*` classes.

## Required Inputs
- `atelier-kova/ARCHITECTURE.md` (9-block section hierarchy and 5-link navigation contract).
- `atelier-kova/memory/decisions.md` (`DEC-001`).

## Operational Steps
1. **Block 1/6 (root `<main>`)**: initialize the semantic document inside `.raw-html-preview` with zero modern CSS.
2. **Blocks 2/6 and 3/6 (`<header>` + `<nav>`)**: add the `ATELIER KOVA` wordmark, `Fictional Studio` label, and a `<ul>` containing the 5 links (`Projects`, `Studio`, `Process`, `Services`, `Contact`).
3. **Block 4/6 (Hero)**: build a single `<h1>`, introductory manifesto, `<button type="button">` CTAs, and the descriptive text slot for the hero photograph.
4. **Block 5/6 (Editorial body)**: assemble `<section>` blocks for Projects (filters + `<article>`), Technical Spec Sheet (`<dl>` with `<dt>`/`<dd>`), Studio, Process (`<ol>`), Services, and Contact (`<form>` with explicit `<label htmlFor>`).
5. **Block 6/6 (`<footer>`)**: close with the illustrative address, quick section links, and expandable photography credits line.

## Non-Negotiable Rules
- **Strict heading hierarchy**: exactly one `<h1>` per page (in the Hero); top-level sections use `<h2>`; inner items use `<h3>`.
- **Native semantics**: use `<button>` for actions and filters, `<a href="#...">` for anchor navigation, `<dl>` for technical specifications, and `<ol>` for ordered process stages.
- **Image slots before CSS**: render `[img: <alt> — <file.webp>]` while `cssStep < 6` to prove the content stays comprehensible without stylesheets.

## Code Examples (Right vs. Wrong)

```tsx
/* WRONG: clickable div without label or semantic list/definition markup */
<div onClick={handleSelect}>Typology: Residential</div>
<input placeholder="Your email" />

/* RIGHT: native semantic elements with explicitly associated labels */
<dl className="kova-spec-dl">
  <div className="kova-spec-row">
    <dt>Typology</dt>
    <dd>Residential</dd>
  </div>
</dl>
<label htmlFor="kova-email">Reply email</label>
<input id="kova-email" name="email" type="email" />
```

## Verification Checklist
- [ ] Exactly one `<h1>` across the entire document.
- [ ] All 4 form fields have a matching `<label htmlFor>`.
- [ ] All 5 `<nav>` links point to `#kova-projetos`, `#kova-estudio`, `#kova-processo`, `#kova-servicos`, and `#kova-contato`.

## Definition of Done
All 6 semantic blocks (`HTML 6/6`) render in logical reading order without styling, unlocking the transition to `css_building`.

## Common Pitfalls
- **Jumping straight into CSS/Tailwind classes**: violates `DEC-001` and hides structural or reading-order defects.
- **Using `<div onClick>` instead of `<button>`**: breaks keyboard activation (`Enter`/`Space`) and screen reader semantics.
