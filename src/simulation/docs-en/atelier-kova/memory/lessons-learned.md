# Lessons Learned

## Resolved Defect (`AUD-001`)
- Horizontal overflow in the `375px` header happened because 5 links with `white-space: nowrap` and fixed horizontal gaps exceeded the `343px` usable inner width of the mobile container.
- Replacing the inline list on mobile with a `44×44px` `Menu` button (`aria-expanded`) and vertical drawer eliminated overflow while preserving full access to all 5 destinations.

## Durable Recommendations
1. Explicitly verify `scrollWidth <= clientWidth` at `375px` after any modification to `<header>` or project grids.
2. Keep `PLAN.md`, `ARCHITECTURE.md`, and `<nav>` bound to the exact same link contract so documentation never drifts.
3. Use local `.webp` photography with fixed `aspect-ratio` and `CREDITS.md` to guarantee offline performance and license compliance.
