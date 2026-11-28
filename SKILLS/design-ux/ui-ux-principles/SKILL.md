---
name: ui-ux-principles
description: >-
  Applies visual hierarchy, consistency, Nielsen usability heuristics, explicit
  loading/empty/error/success states, form ergonomics, and destructive action
  confirmations. Activate when designing or building any user interface or flow.
---

# UI/UX Principles

## Purpose
Ensure every screen is intuitive, forgiving, and predictable by clarifying primary actions, maintaining visual consistency, preserving user input on errors, and explicitly handling every UI state beyond the happy path.

## When to Use
- Designing or implementing a new page, modal, dashboard, table, or multi-step form.
- Auditing an existing interface for usability friction or unclear feedback.
- Adding destructive operations (delete, cancel, revoke, archive, overwrite).

## Inputs / Prerequisites
- User story and task flow ([Requirements & User Stories](../../management/requirements-user-stories/SKILL.md)).
- Design tokens and shared UI primitives ([Design System](../design-system/SKILL.md)).

## Procedure
1. **Establish clear visual hierarchy.** Each screen has one obvious primary goal. Use size, weight, whitespace, and primary button styling for the main action; demote secondary/cancel actions visually.
2. **Design all four UI states for every data-driven view:**
   - **Loading:** skeleton placeholders or inline spinner without layout shift; disable duplicate form submits while pending.
   - **Empty:** helpful explanation + primary call-to-action ("No invoices yet — Create your first invoice"), never a blank box.
   - **Error:** clear plain-language explanation of what failed and how to recover (retry button or field highlight).
   - **Success:** immediate, non-blocking confirmation (toast, banner, or inline state update).
3. **Make forms forgiving and fast:**
   - Keep labels visible above inputs (never rely on placeholder text as the only label).
   - Group related fields logically; avoid multi-column forms for simple vertical flows.
   - Show inline validation next to the offending field and **preserve all valid entered values** when submission fails.
4. **Apply Nielsen's core heuristics:**
   - Keep system status visible (active filters, unsaved changes, step 2 of 4).
   - Match the user's domain language (avoid raw database enum codes like `ERR_TX_409`).
   - Support safe recovery (clear cancel/back links, undo where practical).
5. **Require explicit confirmation for destructive actions.** Use a confirmation dialog naming the target item and consequence (and typed confirmation for irreversible deletions), with the destructive button visually distinct and *not* auto-focused.
6. **Verify keyboard, contrast, and responsive behavior** using [Accessibility](../accessibility/SKILL.md) and [Responsive Frontend](../responsive-frontend/SKILL.md).

## Checklist
- [ ] Every screen has a clear primary action and consistent navigation/layout structure.
- [ ] Loading, empty, error, and success states are all explicitly implemented and tested.
- [ ] Forms use persistent visible labels, inline field errors, and preserve entered data on validation failure.
- [ ] Submit buttons disable or show loading state while in flight to prevent double submissions.
- [ ] Destructive actions require explicit confirmation naming the affected record/impact.
- [ ] No raw technical error codes, stack traces, or internal IDs leak into user-facing copy.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Design empty, loading, error, and success states upfront | Build only the happy-path populated table |
| Keep `<label>` visible above inputs at all times | Use `placeholder="Email"` without a real label |
| Preserve user input and focus first error on invalid submit | Wipe the whole form on a server validation error |
| Disable submit button + show spinner during async POST | Allow rapid double-clicks creating duplicate records |
| Ask explicit confirmation before irreversible deletes | Place a 1-click "Delete" icon next to "Edit" with no prompt |

## Examples

**Example (React/JSX) — All 4 states (loading, empty, error, success):**
```tsx
function OrderList({ query }: { query: QueryState<Order[]> }) {
  if (query.isLoading) return <TableSkeleton rows={5} />;
  if (query.error) {
    return (
      <Alert variant="error" action={<Button onClick={query.retry}>Retry</Button>}>
        Could not load orders. Please try again.
      </Alert>
    );
  }
  if (query.data.length === 0) {
    return <EmptyState title="No orders yet" action={<Button href="/orders/new">Create order</Button>} />;
  }
  return <OrdersTable rows={query.data} />;
}
```

**Example (Laravel Blade) — Preserving input + inline field error + loading disable:**
```html
<form method="POST" action="/projects" x-data="{ submitting: false }" @submit="submitting = true">
  @csrf
  <label for="title">Project Title</label>
  <input id="title" name="title" value="{{ old('title') }}" aria-invalid="@error('title') true @enderror" required />
  @error('title') <p class="error-text" role="alert">{{ $message }}</p> @enderror

  <button type="submit" :disabled="submitting">
    <span x-show="!submitting">Save Project</span>
    <span x-show="submitting">Saving...</span>
  </button>
</form>
```

## Anti-Patterns & Red Flags
- **Blank White Boxes on Empty Results:** leaving users guessing whether data failed to load or does not exist.
- **Toast-Only Critical Errors:** transient 3-second notifications that disappear before users can read validation instructions.
- **Ambiguous Modal Buttons:** "Are you sure? [Cancel] [OK]" instead of "[Keep Order] [Cancel Order]".
- **Silent Button Clicks:** clicking "Export" or "Save" with zero spinner, progress indicator, or confirmation.

## Related Skills
- [Accessibility](../accessibility/SKILL.md)
- [Design System](../design-system/SKILL.md)
- [Responsive Frontend](../responsive-frontend/SKILL.md)
- [Requirements & User Stories](../../management/requirements-user-stories/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
