---
name: technical-debt
description: >-
  Identifies, classifies, tracks, prioritizes, and safely pays down technical debt
  using a debt register, impact-vs-effort scoring, the boy-scout rule, and
  characterization tests. Activate when taking deliberate shortcuts or planning refactors.
---

# Technical Debt Management

## Purpose
Make shortcuts visible, intentional, and scheduled for repayment instead of letting silent entropy slow feature delivery and cause production incidents. Pay down debt safely without breaking working behavior.

## When to Use
- Taking a deliberate, time-boxed shortcut to hit a hard deadline.
- Encountering brittle, duplicated, or untested legacy code during feature work.
- Planning sprint capacity, maintenance windows, or architectural cleanup.
- Triaging recurring bug clusters in the same module.

## Inputs / Prerequisites
- Codebase observations, incident/bug history, and engineering/product priorities.
- Baseline test suite or ability to write characterization tests around target modules.

## Procedure
1. **Identify and classify the debt (Ward Cunningham / Martin Fowler quadrant):**
   - **Prudent & Deliberate:** *"We ship now with an offset query and upgrade to keyset pagination next sprint."*
   - **Prudent & Inadvertent:** *"Now that we built it, we see a cleaner domain boundary."*
   - **Reckless & Deliberate:** *"Skip tests and auth checks to go faster."* (Unacceptable; fix immediately).
   - **Reckless & Inadvertent:** *"We did not know about SQL injection or transactions."* (Fix immediately).
2. **Record every non-trivial debt item in a Debt Register** (markdown doc or issue tracker) with: ID, location, classification, blast radius / interest rate (how much it slows current work or risks outages), proposed fix, and rough effort.
3. **Prioritize by `Risk + Interest Rate` vs `Effort`:**
   - Fix **high-risk / high-interest** items first (security gaps, race conditions, hot modules touched every week).
   - Leave **low-interest** ugly code alone if nobody touches it and it works reliably.
4. **Apply the Boy Scout Rule carefully.** Leave files slightly cleaner than you found them *only within the scope of your task* — keep large unrelated cleanups in separate commits/PRs so reviews and rollbacks stay safe.
5. **Pay down debt safely with characterization tests:**
   - Before refactoring legacy code, write integration/characterization tests locking down current observable behavior.
   - Refactor in small behavior-preserving steps, running tests after each step.
6. **Reserve steady capacity (e.g. 15–20% per cycle)** or pair debt paydown directly with upcoming features touching that module.

## Checklist
- [ ] Any deliberate shortcut taken is documented in the Debt Register or issue tracker with a `TODO(<ticket-id>)` reference.
- [ ] Zero reckless debt (missing auth, missing transactions, hardcoded secrets, untested critical paths) is deferred.
- [ ] Debt items are scored by impact/interest rate and effort before scheduling.
- [ ] Characterization/regression tests exist *before* refactoring legacy modules.
- [ ] Refactoring PRs are kept separate from new feature behavior changes where feasible.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Write tests locking current behavior before refactoring | Rewrite a messy module from scratch without tests |
| Link every `TODO` in code to a tracked ticket/register entry | Leave undated `// TODO: fix this later` comments forever |
| Prioritize debt in frequently changed, bug-prone hotspots | Spend weeks polishing stable code nobody ever edits |
| Keep cleanup PRs small and behavior-preserving | Bundle a 40-file refactor into an urgent feature PR |
| Frame debt to stakeholders in delivery speed & risk terms | Ask for "refactoring time" without explaining business impact |

## Examples

**Example (Technical Debt Register Table — Markdown Artifact):**
```markdown
| ID | Module / Path | Type | Interest / Risk | Effort | Proposed Fix | Owner / Target |
|---|---|---|---|---|---|---|
| TD-01 | `services/BillingService` | Prudent/Deliberate | High: blocks multi-currency | M (3d) | Introduce `Money` value object | @eng / Q4-S2 |
| TD-02 | `jobs/CsvImporter` | Prudent/Inadvertent | Med: slow on >10k rows | S (1d) | Batch inserts (500 rows/tx) | @eng / Next sprint |
| TD-03 | `legacy/XmlExport` | Low-touch legacy | Low: runs once/month | L (5d) | Leave as-is until replaced | Deferred |
```

**Example (Characterization Test Before Refactor — PHP/Pest & JS/Vitest):**
```php
// Lock down existing legacy output before splitting a 300-line helper
it('produces the exact legacy CSV columns and rounding for tax invoices', function () {
    $invoice = Invoice::factory()->create(['subtotal_cents' => 1005, 'tax_rate' => 0.12]);
    expect((new LegacyCsvExporter())->export([$invoice]))
        ->toBe("id,subtotal,tax,total\n{$invoice->id},10.05,1.21,11.26\n");
});
```
```js
// JS/Vitest: pin current behavior across edge cases before simplifying function
it.each([
  [0, 0],
  [999, 100],
  [5000, 0],
])('computes shipping for subtotal %i -> %i', (subtotal, expected) => {
  expect(computeLegacyShipping(subtotal)).toBe(expected);
});
```

## Anti-Patterns & Red Flags
- **Reckless Shortcuts:** calling missing validation, missing auth, or `count() + 1` "tech debt for later" — those are defects, not debt.
- **Big-Bang Rewrite:** throwing away a working system to build v2 from scratch without parity tests (usually recreates the same bugs plus new ones).
- **Orphaned `TODO` Comments:** hundreds of `FIXME` lines with no owner, no context, and no ticket.
- **Gold-Plating Cold Code:** rewriting working, seldom-touched utilities just to match a new pattern.

## Related Skills
- [Clean Code Standards](../../development/clean-code-standards/SKILL.md)
- [Testing Strategy](../testing-strategy/SKILL.md)
- [Planning & Estimation](../../management/planning-estimation/SKILL.md)
- [Code Review](../../development/code-review/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
