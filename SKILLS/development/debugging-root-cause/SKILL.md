---
name: debugging-root-cause
description: >-
  Guides systematic bug investigation: reproduce reliably, isolate variables, form
  and test falsifiable hypotheses, find the root cause (5 Whys), write a failing
  regression test first, and fix without masking symptoms. Activate on any bug or failure.
---

# Debugging & Root Cause Analysis

## Purpose
Solve defects permanently by identifying and fixing the underlying cause rather than patching symptoms. Every fixed bug must leave behind a regression test proving the defect cannot quietly return.

## When to Use
- Investigating a failing test, runtime exception, data corruption, or UI bug.
- Diagnosing flaky tests, race conditions, or environment-specific failures.
- Responding to an alert or user bug report.

## Inputs / Prerequisites
- Exact error message, stack trace, log correlation ID, or failing test command.
- Steps, inputs, and environment state needed to observe the failure.

## Procedure
1. **Reproduce deterministically first.** Never guess a fix for a bug you have not observed failing. Turn the bug report into a minimal automated test or reproducible script.
2. **Capture full evidence.** Read the exact stack trace, HTTP payload, database row state, and structured logs around the timestamp/request ID.
3. **Isolate via binary search.** Narrow down where reality diverges from expectation: client vs server, middleware vs service, query vs serialization, recent commit (`git bisect`) vs data state.
4. **Form a falsifiable hypothesis.** State: *"I believe X fails because Y; if I inspect Z or test case W, I should observe V."* Test one hypothesis at a time.
5. **Dig to the root cause using 5 Whys.** Do not stop at the first broken line; ask why invalid state was allowed to exist (missing DB constraint? missing lock? unvalidated input? stale cache?).
6. **Confirm the failing regression test.** Verify your new test reproduces the exact bug and fails *before* your fix.
7. **Implement the minimal, clean fix at the root.** Avoid defensive band-aids (like silent `try/catch` or null-coalescing over corrupt data) that hide deeper bugs.
8. **Run the regression test and related suites** via the [Validation Gate](../../robustness-quality/validation-gate/SKILL.md) to ensure zero regressions.

## Checklist
- [ ] The bug was reproduced locally or in the target runtime before editing application code.
- [ ] Root cause (not merely the crash site) was identified and explained.
- [ ] A regression test exists that failed before the fix and passes after.
- [ ] Related test suites and static checks pass without skipped assertions.
- [ ] Temporary debug logs, breakpoints, or test data overrides were completely removed.
- [ ] If data corruption occurred, a cleanup/backfill plan is documented or executed.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Write a failing regression test before fixing | Edit code blindly until symptoms vanish |
| Check logs, DB rows, and git diff together | Assume the stack trace line is the root cause |
| Fix the invariant that allowed bad state | Wrap the crash in `if (x != null)` and ignore corrupt state |
| Change one variable at a time while testing | Apply three speculative fixes simultaneously |
| Use `git bisect` for sudden regressions | Manually read dozens of unrelated commits |

## Examples

**Example (5 Whys Root Cause Chain):**
```
Symptom: Users see duplicate invoice numbers in production.
1. Why? Two invoices were saved with code INV-2026-042.
2. Why? Both requests computed Invoice::count() + 1 simultaneously.
3. Why? Sequence generation had no lock or unique constraint retry.
4. Why? The invoices.code column lacked a UNIQUE index in the database.
5. Root fix: Add UNIQUE index on invoices.code + atomic sequence/MAX()+1 retry inside transaction.
```

**Example (Regression Test — Python/pytest & PHP/Pest):**
```python
# Python / pytest: reproduces negative stock race/over-allocation before fix
def test_allocation_rejects_quantity_exceeding_available_stock(service, item):
    item.quantity = 2
    item.save()
    with pytest.raises(InsufficientStockError):
        service.allocate(item_id=item.id, qty=3)
    item.refresh_from_db()
    assert item.quantity == 2
```
```php
// PHP / Pest: reproduces timezone off-by-one boundary before fix
it('treats end-of-day UTC cutoff consistently across server timezones', function () {
    Carbon::setTestNow('2026-11-28 23:59:59 UTC');
    $service = app(BillingCutoffService::class);
    expect($service->isWithinWindow('2026-11-28'))->toBeTrue();
});
```

## Anti-Patterns & Red Flags
- **Shotgun Debugging:** changing random config values or restarting services until it "goes away".
- **Deleting/Weakening a Failing Test:** changing assertions so the test passes instead of fixing the code.
- **Masking with Silent Fallbacks:** `catch (err) { return []; }` turning real failures into misleading empty states.
- **Blaming Cache/Framework First:** assuming the compiler/ORM has a bug before checking your own assumptions and inputs.

## Related Skills
- [Testing Strategy](../../robustness-quality/testing-strategy/SKILL.md)
- [Error Handling & Logging](../error-handling-logging/SKILL.md)
- [Transactions & Integrity](../../database/transactions-integrity/SKILL.md)
- [Validation Gate](../../robustness-quality/validation-gate/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
