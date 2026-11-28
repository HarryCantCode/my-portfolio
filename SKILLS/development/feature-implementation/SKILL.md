---
name: feature-implementation
description: >-
  Guides end-to-end feature delivery in small, verifiable vertical slices from
  clarifying requirements to planning, coding, testing, and passing the validation
  gate. Activate when implementing any new feature or non-trivial enhancement.
---

# Feature Implementation

## Purpose
Deliver complete, tested, production-ready features without scope creep, partial states, or unverified assumptions. Break work into vertical slices so every step leaves the codebase working and deployable.

## When to Use
- Implementing a user story, enhancement, or new endpoint/UI workflow.
- Extending an existing module with new rules, states, or integrations.
- Coordinating schema, backend, frontend, and test changes together.

## Inputs / Prerequisites
- Accepted requirements and acceptance criteria (see [Requirements & User Stories](../../management/requirements-user-stories/SKILL.md)).
- Existing architecture conventions and relevant design doc/ADR if cross-module.
- Passing baseline test suite before making edits.

## Procedure
1. **Clarify ambiguity before writing code.** Confirm edge cases, permissions, validation rules, error messages, and UI states. Ask questions upfront rather than guessing business rules.
2. **Inspect existing code and patterns.** Read the target module, related models/services, policies, and tests to reuse existing helpers instead of inventing parallel conventions.
3. **Plan small vertical slices.** Sequence the change cleanly:
   - Schema / migration + model sync.
   - Domain service / business rules + transaction boundaries.
   - Validation + authorization policy/guard.
   - Controller / API / UI views (including loading, empty, error, success states).
   - Automated unit + integration/feature tests.
4. **Write tests alongside (or before) implementation.** Cover the happy path, validation rejections, unauthorized actors, edge cases, and concurrency if shared state is mutated.
5. **Keep changes scoped.** Avoid opportunistic unrelated edits outside the task; log unrelated debt separately.
6. **Run the [Validation Gate](../../robustness-quality/validation-gate/SKILL.md).** Execute migrations, run affected test suites in the real runtime, audit transactions/security, and run formatter/linter.
7. **Self-review your diff** line by line (`git diff`) for stray debug code, missing auth checks, or unrequested side effects.
8. **Report with concrete evidence** (files changed, commands run, exact test results) and ask before committing/pushing.

## Checklist
- [ ] All acceptance criteria and edge cases are mapped to tests and verified.
- [ ] Existing codebase helpers, styles, and architectural layers were reused.
- [ ] Schema changes have migrations that were executed and verified.
- [ ] Every mutating action has server-side input validation and authorization checks.
- [ ] Multi-record writes run inside transactions; finite resources use locks or atomic updates.
- [ ] Affected automated tests and linter pass after the final edit.
- [ ] Diff reviewed for unintended edits, dead code, or hardcoded secrets.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Deliver complete thin vertical slices (DB -> API -> UI -> test) | Build 10 unrelated files before running a single test |
| Reuse existing services, policies, and UI components | Invent a second pattern for validation or error formatting |
| Keep controllers thin and business rules in services | Put multi-table updates or rules inside route handlers |
| Run the full validation gate after your final edit | Assume "it should pass" without executing tests |
| Ask when acceptance criteria conflict or leave gaps | Silently invent critical business or security rules |

## Examples

**Example (Vertical Slice Sequence — Booking Cancellation Feature):**
```
Slice 1: Migration (add canceled_at, cancel_reason) + run migrate + update model fields
Slice 2: CancellationService (transaction + state check + refund trigger + audit log)
Slice 3: Policy (only owner or admin can cancel) + Form/Schema validator
Slice 4: Endpoint + UI confirmation modal + error/success feedback
Slice 5: Feature tests (owner succeeds, non-owner 403, already-canceled 409, rollback on failure)
```

**Example (Laravel/PHP vs Node.js/Express — Feature Test Structure):**
```php
// Laravel/Pest
it('forbids non-owners from canceling a booking', function () {
    $owner = User::factory()->create();
    $stranger = User::factory()->create();
    $booking = Booking::factory()->for($owner)->create();

    $this->actingAs($stranger)
        ->postJson("/api/v1/bookings/{$booking->id}/cancel", ['reason' => 'test'])
        ->assertForbidden();
});
```
```js
// Node.js / Vitest + Supertest
it('forbids non-owners from canceling a booking', async () => {
  const res = await request(app)
    .post(`/api/v1/bookings/${booking.id}/cancel`)
    .set('Authorization', `Bearer ${strangerToken}`)
    .send({ reason: 'test' });
  expect(res.status).toBe(403);
});
```

## Anti-Patterns & Red Flags
- **Big-Bang Coding:** editing 30 files before running migrations, linter, or tests once.
- **Happy-Path-Only Delivery:** skipping authorization, error states, and validation tests.
- **Drive-By Refactoring:** mixing huge formatting/rename diffs with feature changes, making review and revert risky.
- **UI-Only Validation:** hiding a button in the frontend without enforcing the rule on the backend.

## Related Skills
- [Requirements & User Stories](../../management/requirements-user-stories/SKILL.md)
- [Clean Code Standards](../clean-code-standards/SKILL.md)
- [Testing Strategy](../../robustness-quality/testing-strategy/SKILL.md)
- [Validation Gate](../../robustness-quality/validation-gate/SKILL.md)
- [Git Workflow](../../devops/git-workflow/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
