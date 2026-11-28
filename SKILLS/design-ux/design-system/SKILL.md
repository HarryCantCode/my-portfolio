---
name: design-system
description: >-
  Builds and maintains a consistent UI design system using semantic design tokens
  (color, spacing, typography, radius, elevation), reusable component primitives with
  explicit states, and component docs. Activate when styling UI or adding components.
---

# Design System & Component Library

## Purpose
Eliminate visual drift, duplicated CSS, and one-off hex colors or magic pixel values by expressing all UI through semantic design tokens and well-documented reusable components.

## When to Use
- Introducing or updating colors, typography scales, spacing, shadows, or theme modes (light/dark).
- Creating a new reusable UI primitive (Button, Badge, Modal, Input, DataTable, Alert).
- Refactoring inconsistent inline styles or duplicated page-level UI markup.

## Inputs / Prerequisites
- Brand/theme palette, contrast requirements ([Accessibility](../accessibility/SKILL.md)), and existing frontend stack (CSS variables, Tailwind, Blade/Vue/React components).

## Procedure
1. **Define two tiers of design tokens:**
   - **Primitive tokens:** raw scale values (`--blue-600: #2563eb`, `--space-4: 1rem`).
   - **Semantic tokens:** purpose-driven aliases (`--color-primary`, `--color-bg-surface`, `--color-text-danger`, `--radius-md`). Components consume semantic tokens so theming (e.g. dark mode) works globally without touching component markup.
2. **Enforce consistent spacing and typography scales.** Use a predictable base unit (e.g. 4px / 0.25rem scale) and a limited set of type sizes/weights (`heading-lg`, `body-md`, `caption`) instead of arbitrary values (`13px`, `17px`, `margin-top: 19px`).
3. **Design every interactive component across all states:** `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, and `error`/`invalid`. Never ship a component with only a default appearance.
4. **Keep component APIs small, explicit, and composable.** Prefer bounded variants (`variant="primary" | "secondary" | "danger"`, `size="sm" | "md"`) over exposing dozens of arbitrary style flags.
5. **Centralize primitives and document usage.** Every shared component should show its variants, props/slots, and accessibility notes in one place (Storybook, catalog page, or component docblock).
6. **Delete one-off overrides.** When a screen needs a slightly different pattern, either reuse an existing variant or deliberately extend the shared component instead of copying markup into a single view.

## Checklist
- [ ] UI styling uses semantic design tokens (CSS custom properties or theme config), not hardcoded one-off hex colors.
- [ ] Spacing, typography, border radius, and elevation adhere to the project's defined scale.
- [ ] Every interactive component implements `default`, `hover`, `focus-visible`, `disabled`, and `loading`/`error` states.
- [ ] Shared components expose bounded semantic variants rather than ad-hoc style props everywhere.
- [ ] All shared tokens and component variants meet WCAG AA contrast requirements.
- [ ] Component documentation/examples are updated alongside new primitives or variants.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Reference semantic tokens (`var(--color-danger)`) | Hardcode hex values (`#dc2626`) across 30 files |
| Reuse and extend shared `<x-button>` / `<Button>` primitives | Copy-paste raw button utility classes on every page |
| Design focus, disabled, and loading states into components | Style only the resting default state |
| Constrain variants (`primary`, `ghost`, `danger`) | Allow arbitrary custom colors on every button call site |
| Support dark/high-contrast themes via semantic token overrides | Hardcode white `#fff` backgrounds on cards |

## Examples

**Example (CSS Custom Properties — Primitive & Semantic Tokens):**
```css
:root {
  --raw-slate-900: #0f172a;
  --raw-blue-600: #2563eb;
  --raw-red-600: #dc2626;

  --color-text-primary: var(--raw-slate-900);
  --color-action-primary: var(--raw-blue-600);
  --color-status-danger: var(--raw-red-600);
  --space-sm: 0.5rem;
  --space-md: 1rem;
  --radius-md: 0.5rem;
}
```

**Example (Laravel Blade Component vs React Component — Bounded Variants):**
```html
{{-- resources/views/components/button.blade.php --}}
@props(['variant' => 'primary', 'size' => 'md', 'type' => 'button'])
@php
  $variants = [
    'primary' => 'bg-[var(--color-action-primary)] text-white hover:opacity-90',
    'danger'  => 'bg-[var(--color-status-danger)] text-white hover:opacity-90',
  ];
@endphp
<button type="{{ $type }}" {{ $attributes->merge(['class' => 'rounded-md font-medium focus-visible:outline-2 ' . ($variants[$variant] ?? $variants['primary'])]) }}>
  {{ $slot }}
</button>
```
```tsx
// React / TypeScript
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
};

export function Button({ variant = 'primary', loading = false, disabled, children, ...rest }: ButtonProps) {
  return (
    <button className={`btn btn--${variant}`} disabled={disabled || loading} aria-busy={loading} {...rest}>
      {loading ? 'Working...' : children}
    </button>
  );
}
```

## Anti-Patterns & Red Flags
- **Token Soup / Raw Utility Explosion:** duplicating 15 utility classes identically on 40 buttons with no shared component.
- **Missing `focus-visible` or `disabled` Styling:** users cannot tell when a button is disabled or focused.
- **Breaking Semantic Tokens:** naming a token `--color-green` and then turning it blue in a rebrand.
- **Snowflake Screens:** one page inventing its own modal, badge, and spacing scale separate from the app.

## Related Skills
- [UI/UX Principles](../ui-ux-principles/SKILL.md)
- [Accessibility](../accessibility/SKILL.md)
- [Responsive Frontend](../responsive-frontend/SKILL.md)
- [Clean Code Standards](../../development/clean-code-standards/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
