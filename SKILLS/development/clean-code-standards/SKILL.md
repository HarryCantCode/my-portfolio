---
name: clean-code-standards
description: >-
  Enforces readable, maintainable code through clear naming, small focused functions,
  shallow nesting, meaningful comments, formatting/linting, and timely refactoring.
  Activate whenever writing, editing, or refactoring application or test code.
---

# Clean Code Standards

## Purpose
Minimize the time it takes the next engineer (or AI agent) to understand, safely modify, and verify code. Clean code communicates intent through structure and naming, leaving comments for non-obvious invariants and "why" decisions.

## When to Use
- Writing any new module, class, function, or test.
- Refactoring complex or duplicated logic.
- Addressing code smells flagged during review or static analysis.
- Formatting and linting before running the validation gate.

## Inputs / Prerequisites
- Language/framework style guide and formatter configuration (e.g. Prettier, ESLint, Pint, Ruff, Black, Spotless).
- Existing codebase naming and folder conventions.

## Procedure
1. **Name for domain intent, not mechanics.** Use `calculateLateFee()` over `processData()`, `isEligibleForDiscount` over `flag`, and `activeSubscriptions` over `list`. Match domain vocabulary consistently.
2. **Keep functions short and single-purpose.** Aim for <= 30 lines and <= 3 parameters. If a function needs an object of options or a boolean flag that splits its behavior in two, split it into two functions.
3. **Flatten nesting with early returns (guard clauses).** Handle invalid states, nulls, and authorization failures at the top of the function so the happy path sits at shallow indentation.
4. **Eliminate magic numbers and string literals.** Extract constants or enums (`MAX_LOGIN_ATTEMPTS = 5`, `OrderStatus::Pending`) with clear names.
5. **Write comments only for "why", never "what".** Explain non-obvious constraints, race-condition workarounds, regulatory formulas, or invariants. Delete commented-out code; Git holds history.
6. **Remove duplication using the Rule of Three.** When three blocks share structure, extract a single parameterized helper; keep small, clear duplication when two callers are only coincidentally similar.
7. **Run the project formatter and static analyzer** cleanly before moving to tests (zero new warnings).

## Checklist
- [ ] Functions are concise, cohesive, and use early returns rather than deep `if/else` trees.
- [ ] Variable, method, and class names accurately describe domain concepts without cryptic abbreviations.
- [ ] Zero magic numbers or unlabelled status strings remain in business logic.
- [ ] Zero dead code, unused imports, leftover `console.log`/`dd()`/`print()` calls, or commented-out blocks exist.
- [ ] Comments explain non-obvious *why* decisions and invariants rather than restating syntax.
- [ ] Project formatter and linter/static analyzer pass with zero new errors or warnings.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Use guard clauses to exit early on invalid cases | Nest 4-5 levels of `if` statements |
| Replace magic strings with enums or constants | Scatter `'pending'`, `'PENDING'`, `2` across files |
| Extract cohesive helper functions with clear names | Write 150-line functions with `# Step 1`, `# Step 2` comments |
| Comment *why* a lock or retry exists | Write `// increment i by 1` above `i++` |
| Delete unused code immediately | Keep commented-out old implementations "just in case" |

## Examples

**Example (TypeScript) — Guard clauses replacing deep nesting:**
```ts
// Bad: deep nesting obscures the happy path
function calculateShipping(order: Order): number {
  if (order.items.length > 0) {
    if (!order.isDigitalOnly) {
      if (order.subtotalCents >= FREE_SHIPPING_THRESHOLD) {
        return 0;
      }
      return STANDARD_SHIPPING_CENTS;
    }
  }
  return 0;
}

// Good: flat, explicit early returns
function calculateShipping(order: Order): number {
  if (order.items.length === 0 || order.isDigitalOnly) return 0;
  if (order.subtotalCents >= FREE_SHIPPING_THRESHOLD) return 0;
  return STANDARD_SHIPPING_CENTS;
}
```

**Example (PHP/Laravel) — Enum + typed domain method replacing magic strings:**
```php
enum InvoiceStatus: string
{
    case Draft = 'draft';
    case Issued = 'issued';
    case Paid = 'paid';
}

// Clear intent, compiler/IDE checked
if ($invoice->status === InvoiceStatus::Paid) {
    throw new DomainConflictException('Paid invoices cannot be modified.');
}
```

## Anti-Patterns & Red Flags
- **Boolean Flag Arguments:** `renderReport(data, true, false)` — callers cannot tell what `true` means; split into explicit functions or named options.
- **Primitive Obsession:** passing raw arrays/maps everywhere instead of typed DTOs or value objects.
- **Shotgun Surgery:** adding one status requires editing 12 separate `switch` statements instead of one state map/enum.
- **Clever One-Liners:** nested ternary expressions or dense chained lambdas that take minutes to decode.
- **Swallowed Exceptions:** empty `catch (e) {}` blocks hiding failures.

## Related Skills
- [Design Patterns](../../architecture/design-patterns/SKILL.md)
- [Code Review](../code-review/SKILL.md)
- [Technical Debt](../../robustness-quality/technical-debt/SKILL.md)
- [Validation Gate](../../robustness-quality/validation-gate/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
