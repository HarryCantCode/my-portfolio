---
name: responsive-frontend
description: >-
  Builds mobile-first, fluid responsive layouts with CSS Grid/Flexbox, adaptable
  data-heavy tables/forms, optimized media, and fast Core Web Vitals (LCP, INP, CLS).
  Activate when creating page layouts, tables, or optimizing frontend rendering speed.
---

# Responsive & Performant Frontend

## Purpose
Deliver interfaces that remain readable, touch-friendly, and fast across mobile phones, tablets, and wide desktop monitors without horizontal overflow, layout jumps, or bloated JavaScript bundles.

## When to Use
- Designing page shells, navigation bars, dashboards, forms, or data-dense tables.
- Debugging overflow/clipping bugs on small viewports.
- Improving frontend load speed and Core Web Vitals (LCP, INP, CLS).

## Inputs / Prerequisites
- Design system spacing/breakpoint tokens ([Design System](../design-system/SKILL.md)).
- Target devices/viewports and key screen content (lists, charts, forms).

## Procedure
1. **Start mobile-first.** Write base CSS for narrow screens (320px–480px single-column flow, stacked actions, `>= 44x44px` touch targets), then progressively enhance with `min-width` media/container queries (`640px`, `768px`, `1024px`, `1280px`).
2. **Use fluid layouts (`Grid`, `Flexbox`, `minmax`, `clamp`).** Avoid fixed pixel widths (`width: 900px`) on containers; use `max-width` + `width: 100%` and intrinsic grid columns (`repeat(auto-fit, minmax(260px, 1fr))`).
3. **Handle data-heavy tables intentionally on narrow screens:**
   - Either wrap in an accessible horizontal scroll container (`overflow-x-auto` + `tabindex="0"`) with sticky first column, **or** transform rows into labeled cards on mobile. Never shrink columns until text wraps one letter per line.
4. **Eliminate Cumulative Layout Shift (CLS <= 0.1).** Always declare explicit `width`/`height` or `aspect-ratio` on images, avatars, embeds, and skeletons so content never jumps as assets load.
5. **Optimize Largest Contentful Paint (LCP <= 2.5s) and Interaction to Next Paint (INP <= 200ms):**
   - Serve modern image formats (WebP/AVIF) sized via `srcset`, `loading="lazy"` for below-the-fold images, and `fetchpriority="high"` on the hero/LCP image.
   - Code-split heavy routes/charts (`import()`), tree-shake unused libraries, and debounce expensive filter inputs.
6. **Test at multiple real viewports** (375px mobile, 768px tablet, 1440px desktop) and verify zero unintended horizontal page scrollbar (`documentElement.scrollWidth <= innerWidth`).

## Checklist
- [ ] Layouts are mobile-first and adapt cleanly at mobile (375px), tablet (768px), and desktop (1280px+) widths.
- [ ] Zero unintended horizontal page overflow occurs at 320px–1440px viewports.
- [ ] Touch targets for buttons, links, and checkboxes meet `>= 44x44px` hit area on touch viewports.
- [ ] Data tables remain readable on narrow screens (clean scroll wrapper or responsive card view).
- [ ] Images and media define explicit `width`/`height` or `aspect-ratio` to prevent layout shifts (CLS).
- [ ] Below-the-fold images lazy-load; heavy charts/editors are code-split rather than blocking initial paint.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Write mobile-first CSS (`min-width` queries) and fluid `max-width` | Hardcode `width: 1200px` on wrappers causing mobile scroll |
| Give images `width`, `height`, or `aspect-ratio` | Inject dynamic images/banners causing page text to jump |
| Use `overflow-x: auto` or card collapse on wide tables | Force 10-column tables into 375px without scrolling |
| Lazy-load offscreen media and code-split heavy widgets | Bundle a 2MB chart/PDF library into the login page |
| Test with browser DevTools throttling & real narrow widths | Verify layouts only on a 27-inch maximized monitor |

## Examples

**Example (CSS / Tailwind) — Fluid responsive card grid + accessible horizontal table scroll:**
```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: var(--space-md);
}
```
```html
<!-- Blade / HTML: scroll-safe table wrapper + explicit image dimensions -->
<div class="overflow-x-auto rounded-md border" tabindex="0" role="region" aria-label="Orders table">
  <table class="min-w-full">...</table>
</div>
<img src="/assets/hero.webp" width="1200" height="630" fetchpriority="high" alt="Workflow overview" />
```

**Example (React/TypeScript) — Route/widget code-splitting to protect initial INP/LCP:**
```tsx
import { lazy, Suspense } from 'react';

const AnalyticsChart = lazy(() => import('./AnalyticsChart'));

export function DashboardMetrics() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded bg-slate-200" />}>
      <AnalyticsChart />
    </Suspense>
  );
}
```

## Anti-Patterns & Red Flags
- **`100vw` With Vertical Scrollbars:** causes subtle horizontal overflow on Windows browsers; prefer `100%`.
- **Unbounded Base64 / Uncompressed PNG Assets:** 4MB images tanking mobile LCP.
- **Hiding Critical Columns Silently on Mobile Without Detail Access:** if mobile hides status or total, users cannot complete tasks.
- **Desktop-Only Hover Tooltips for Essential Info:** touch devices have no hover state.

## Related Skills
- [UI/UX Principles](../ui-ux-principles/SKILL.md)
- [Accessibility](../accessibility/SKILL.md)
- [Design System](../design-system/SKILL.md)
- [Scalability & Performance](../../architecture/scalability-performance/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
