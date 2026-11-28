---
name: testing-strategy
description: >-
  Designs and implements an automated test suite using the test pyramid: unit, integration, and end-to-end
  tests with isolated fixtures, authorization and concurrency coverage, and flaky-test control. Activate when
  adding a feature, fixing a bug, refactoring, setting up a new test suite, or when tests are slow, flaky, or missing.
---

# Testing Strategy

## Purpose
Produce tests that prove behavior, catch regressions, and run fast and deterministically. A good suite lets
anyone refactor with confidence; a bad one is slow, flaky, and tests implementation details.

## When to Use
- Before or while implementing any feature, endpoint, or domain rule.
- When fixing a bug (a regression test is mandatory).
- When introducing roles/permissions, finite resources, money math, or state machines.
- When the suite is slow (> 10 min), flaky, or coverage of critical paths is unknown.

## Inputs / Prerequisites
- Acceptance criteria for the change (see requirements skill).
- One chosen test framework per language (do not mix two styles in one codebase).
- A test database/runtime that mirrors production engine and version (same DB engine; avoid SQLite-for-MySQL substitutions for locking/constraint tests).
- Factories/fixtures for core entities.

## Procedure
1. **Map behavior to the pyramid.** For each acceptance criterion pick the lowest layer that can prove it:
   ```
            /\        E2E (few): critical user journeys through real UI/API
           /  \
          /----\      Integration (some): HTTP + DB + framework wiring, auth, validation
         /      \
        /--------\    Unit (many): pure domain logic, calculators, state transitions, generators
   ```
   Target ratio roughly 70/20/10 by count. Business-rule-heavy CRUD apps may weight integration higher; that is fine if tests stay fast.
2. **Write the test matrix first.** Use [templates/test-matrix.md](templates/test-matrix.md). For every endpoint/use case list: happy path, validation failure (422/400), unauthenticated (401/redirect), unauthorized (403/404), not found, edge cases (empty, zero, one, max, duplicate), and concurrency where a finite resource or sequence is touched.
3. **Unit-test domain logic in isolation.** No HTTP, no network. Inject collaborators; fake the clock and random sources. Cover boundaries (0, 1, n, max, negative, rounding).
4. **Integration-test through the public boundary.** Send real requests to routes/handlers, assert status code, response shape, and resulting DB state. Assert side effects (events, jobs, emails) with framework fakes.
5. **Test authorization as a matrix, not a happy path.** Every role x every protected action. Include IDOR checks: user A must not read/modify user B's resource by changing an ID.
6. **Test concurrency and integrity explicitly.**
   - Transaction rollback: force an exception mid-operation and assert no partial rows remain.
   - Finite resources: simulate two allocations exceeding stock; assert stock never goes negative and one request fails cleanly.
   - Sequences: create N records concurrently (or simulate a duplicate-key collision) and assert unique, gap-tolerant codes.
7. **Isolate every test.** Each test builds its own data via factories, runs inside a rolled-back transaction or a freshly migrated DB, and never depends on test order or shared mutable state. Freeze time; seed randomness.
8. **Use factories, not giant shared fixtures.** Factories with sensible defaults plus named states (`suspended`, `withItems(3)`). Only specify attributes the test cares about.
9. **Write regression tests red-first.** Reproduce the bug in a test, watch it fail, fix, watch it pass.
10. **Set coverage goals that mean something.** Line coverage >= 80% on domain/service layer, 100% of authorization rules and money/stock calculations. Never chase 100% globally; never exclude files to inflate numbers.
11. **Handle flaky tests immediately.** Follow [references/flaky-test-playbook.md](references/flaky-test-playbook.md): reproduce with repeated runs, find the nondeterminism source, fix or quarantine with a ticket and owner within one day.
12. **Run the full suite before merge**, in the real runtime (container/CI image), not only the tests you think are relevant.

## Checklist
- [ ] Every acceptance criterion maps to at least one automated test.
- [ ] Each new endpoint has success, validation-failure, unauthenticated, and unauthorized tests.
- [ ] Authorization tests cover every role against every new protected action.
- [ ] Bug fixes include a regression test that failed before the fix.
- [ ] Multi-step writes have a rollback test; finite resources have an over-allocation test.
- [ ] Tests pass when run in random order and in isolation (`--random-order` / single-file run).
- [ ] No test uses `sleep()` for synchronization or depends on wall-clock time.
- [ ] Domain/service layer coverage >= 80%; auth and money/stock rules 100%.
- [ ] Full suite passes in the project's real runtime; meets [Definition of Done](../../_shared/definition-of-done.md) section 2.

## Do / Don't
| Do | Don't |
|---|---|
| Assert observable behavior (response, DB state, emitted event) | Assert private method calls or internal call order |
| Build data per test with factories | Share one seeded DB mutated by many tests |
| Fake time (`freezeTime`, fake timers) | Compare against `now()` with tolerance hacks |
| Test denial paths (403/404) for every role | Test only the admin happy path |
| Use the same DB engine as production for integration tests | Use SQLite to test MySQL/Postgres locking or constraints |
| Name tests as behavior: `rejects_allocation_when_stock_insufficient` | Name tests `test1`, `testUpdate` |
| Quarantine a flaky test with a ticket and deadline | Add retries to hide flakiness permanently |
| Mock only at system boundaries (HTTP clients, mailers, clock) | Mock the code under test or the ORM |

## Examples
Example (Laravel/PHP, Pest) - authorization matrix and over-allocation:
```php
dataset('forbidden_roles', ['viewer', 'staff']);

it('forbids non-managers from allocating stock', function (string $role) {
    $user = User::factory()->withRole($role)->create();
    $item = Item::factory()->create(['qty_available' => 5]);

    $this->actingAs($user)
        ->postJson("/api/v1/items/{$item->id}/allocations", ['qty' => 1])
        ->assertForbidden();

    expect($item->fresh()->qty_available)->toBe(5);
})->with('forbidden_roles');

it('rejects allocation exceeding stock and leaves stock untouched', function () {
    $item = Item::factory()->create(['qty_available' => 2]);
    $this->actingAs(User::factory()->manager()->create())
        ->postJson("/api/v1/items/{$item->id}/allocations", ['qty' => 3])
        ->assertStatus(422)->assertJsonValidationErrors('qty');
    expect($item->fresh()->qty_available)->toBe(2);
});
```

Example (Node/Express, Jest + Supertest) - rollback on mid-operation failure:
```js
test('order creation rolls back fully when payment step throws', async () => {
  jest.spyOn(paymentGateway, 'charge').mockRejectedValue(new Error('gateway down'));
  const res = await request(app).post('/api/v1/orders')
    .set('Authorization', `Bearer ${await tokenFor('customer')}`)
    .send({ items: [{ sku: 'A1', qty: 1 }] });

  expect(res.status).toBe(502);
  expect(await db('orders').count('* as n')).toEqual([{ n: 0 }]);
  expect(await db('order_lines').count('* as n')).toEqual([{ n: 0 }]);
});
```

Example (Python/pytest, Django) - factory with only relevant attributes:
```python
def test_invoice_total_ignores_voided_lines(db):
    invoice = InvoiceFactory(lines=[LineFactory(amount=100), LineFactory(amount=50, voided=True)])
    assert invoice.total() == Decimal("100.00")
```

## Anti-Patterns & Red Flags
- **Ice-cream cone:** most coverage in slow E2E/UI tests, few unit tests.
- **Test-after-the-fact with no failing step:** the test may never have been able to fail.
- **Order-dependent tests:** pass in suite, fail alone (or vice versa).
- **Assertion-free tests** or tests asserting only `status 200`.
- **Snapshot everything:** huge snapshots nobody reviews; updated blindly.
- **Deleting or loosening a failing assertion** to go green without a spec change.
- **`sleep(2)` to wait for async work** instead of awaiting, polling with timeout, or using fakes.
- **Coverage theater:** excluding directories or writing tests that execute code without asserting.

## Related Skills
- [Validation Gate](../validation-gate/SKILL.md) - runs these suites before delivery.
- [Defensive Programming](../defensive-programming/SKILL.md) - the behaviors your concurrency tests verify.
- [Debugging & Root Cause](../../development/debugging-root-cause/SKILL.md)
- [Authorization & RBAC](../../security-auth/authorization-rbac/SKILL.md)
- [Transactions & Integrity](../../database/transactions-integrity/SKILL.md)
- [CI/CD Pipelines](../../devops/ci-cd-pipelines/SKILL.md)
- [Requirements & User Stories](../../management/requirements-user-stories/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
