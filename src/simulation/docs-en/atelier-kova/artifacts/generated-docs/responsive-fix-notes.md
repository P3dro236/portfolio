# Responsive Remediation Notes (T06)

## Applied Change
Hid the horizontal `.kova-nav-list` at `<= 600px` / `.kova-viewport-mobile` and rendered a `44×44px` `Menu` button (`aria-expanded`) connected to the vertical `.kova-mobile-drawer` listing all 5 links at a minimum height of `44px`.

```diff
+<button
+  type="button"
+  onClick={() => setMobileMenuOpen((prev) => !prev)}
+  aria-expanded={mobileMenuOpen}
+  aria-label="Toggle mobile menu"
+  className="kova-mobile-toggle-btn"
+>
+  Menu
+</button>
```

## Verification at `375px`
- Measured width post-fix: `scrollWidth === 375px` (`0` horizontal overflow).
- Drawer open/close behavior tested with dynamic `aria-expanded` updates.
