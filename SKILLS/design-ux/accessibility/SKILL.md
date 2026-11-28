---
name: accessibility
description: >-
  Enforces WCAG 2.2 AA compliance through semantic HTML, full keyboard navigation,
  focus management, restrained ARIA usage, sufficient color contrast, and automated
  plus manual testing. Activate when creating or auditing any web UI or component.
---

# Accessibility (WCAG AA)

## Purpose
Make every interface usable by people navigating via keyboard, screen readers, voice control, high-contrast modes, or magnification — treating accessibility as a baseline functional requirement, not an afterthought.

## When to Use
- Building or modifying any UI component, form, modal, table, navigation menu, or chart.
- Choosing brand/status colors, typography, or interactive states.
- Reviewing frontend PRs or auditing pages against WCAG 2.2 AA.

## Inputs / Prerequisites
- UI component specs and design tokens ([Design System](../design-system/SKILL.md)).
- Target compliance level (WCAG 2.2 AA minimum).

## Procedure
1. **Use native semantic HTML first.** Choose `<button>` for actions, `<a href>` for navigation, `<header>`, `<nav>`, `<main>`, `<table>` with `<th scope>`, and `<label for="...">`. Never use clickable `<div>` or `<span>` elements for interactive controls.
2. **Maintain clean heading hierarchy.** One `<h1>` per page matching the main title, followed sequentially by `<h2>`, `<h3>` without skipping levels for visual size.
3. **Ensure 100% keyboard operability:**
   - Every interactive element must be reachable via `Tab`/`Shift+Tab` in logical visual order.
   - Always keep a clear visible `:focus-visible` indicator (never write `outline: none` without a high-contrast replacement).
   - Provide a "Skip to main content" link at the top of the layout.
4. **Manage focus explicitly in dynamic UI:**
   - Opening a modal/drawer moves focus inside it, traps `Tab` within it, closes on `Escape`, and restores focus to the trigger button on close.
   - Announce asynchronous status updates (toasts, validation summaries) via `aria-live="polite"` or `role="alert"`.
5. **Apply ARIA sparingly and accurately.** Follow the first rule of ARIA: if native HTML provides the semantics, do not add ARIA. Always pair custom widgets (tabs, comboboxes, accordions) with required ARIA attributes and arrow-key behavior.
6. **Verify contrast and non-color indicators:**
   - Normal text contrast `>= 4.5:1`; large text (`>= 18pt` or `14pt bold`) and UI icons/borders `>= 3:1`.
   - Never convey meaning by color alone (pair red/green badges with text labels or icons).
7. **Test with both automated tools and manual keyboard/screen-reader checks** (axe-core, Lighthouse, Tab-only walkthrough).

## Checklist
- [ ] All interactive controls use native `<button>`, `<a href>`, `<input>`, or `<select>` (zero clickable `<div>`s).
- [ ] Every form input, icon button, and image has an accessible label/name (`<label>`, `aria-label`, or meaningful `alt`; decorative images use `alt=""`).
- [ ] Complete task flows work using only the keyboard (`Tab`, `Enter`, `Space`, `Escape`, arrow keys) with visible focus outlines.
- [ ] Modals trap focus, close on `Escape`, and return focus to their trigger on close.
- [ ] Text contrast is `>= 4.5:1` and non-text UI contrast is `>= 3:1`; status never relies solely on color.
- [ ] Heading levels (`h1` -> `h2` -> `h3`) and landmarks (`main`, `nav`) are valid and sequential.
- [ ] Automated accessibility check (axe-core / Playwright-axe / Lighthouse) passes with zero critical violations.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Use `<button type="button">` for interactive triggers | Attach `onClick` to `<div class="btn">` or `<span>` |
| Style `:focus-visible` with a clear `2px` high-contrast ring | Set `*:focus { outline: none; }` globally |
| Pair status colors with icons and text ("Overdue", "Approved") | Show only a red or green dot with no text or title |
| Connect errors via `aria-describedby` and `role="alert"` | Render red error text disconnected from the input in DOM |
| Use `<th scope="col">` and `<caption>` on data tables | Build tabular grids out of nested `<div>` elements |

## Examples

**Example (HTML / Blade) — Accessible icon button + labeled form field with error binding:**
```html
<button type="button" class="icon-btn" aria-label="Delete attachment report.pdf">
  <svg aria-hidden="true" class="w-4 h-4">...</svg>
</button>

<label for="due-date">Due Date</label>
<input id="due-date" name="due_date" type="date" aria-describedby="due-date-hint due-date-err" aria-invalid="true" />
<p id="due-date-hint">Format: YYYY-MM-DD</p>
<p id="due-date-err" role="alert">Due date cannot be in the past.</p>
```

**Example (Playwright + axe-core / TypeScript) — Automated accessibility test:**
```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('orders page has no critical WCAG AA violations', async ({ page }) => {
  await page.goto('/orders');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(results.violations).toEqual([]);
});
```

## Anti-Patterns & Red Flags
- **Removing Focus Outlines:** `* { outline: none; }` makes keyboard navigation invisible and unusable.
- **Positive `tabindex` (`tabindex="5"`):** breaks natural DOM tab order; use `0` or `-1` only.
- **Redundant or Wrong ARIA:** `<button role="button">` or `<div role="button">` without `tabindex="0"` and `Enter`/`Space` key handlers.
- **Auto-Playing Carousels/Animations Without `prefers-reduced-motion`:** disorients vestibular-sensitive users.

## Related Skills
- [UI/UX Principles](../ui-ux-principles/SKILL.md)
- [Design System](../design-system/SKILL.md)
- [Responsive Frontend](../responsive-frontend/SKILL.md)
- [Testing Strategy](../../robustness-quality/testing-strategy/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
