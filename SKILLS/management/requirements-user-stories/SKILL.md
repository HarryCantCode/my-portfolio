---
name: requirements-user-stories
description: >-
  Turns vague requests into clear, testable requirements: user stories that pass INVEST,
  Given/When/Then acceptance criteria, and explicit non-functional requirements. Activate
  before building any feature, change request, or bug fix whose expected behavior is not
  yet written down and agreed.
---

# Requirements & User Stories

## Purpose
Make sure the team builds the *right* thing before building it *well*. Every unit of work
must have a named user, a stated goal, verifiable acceptance criteria, and known constraints,
so that "done" can be proven rather than argued about.

## When to Use
- A request arrives as a one-liner ("add export", "make it faster", "fix login").
- A task touches money, permissions, data deletion, or anything irreversible.
- Two readers could reasonably interpret the request differently.
- Before estimating (see planning) or before writing the first test.
- When a bug report lacks expected vs. actual behavior or reproduction steps.

## Inputs / Prerequisites
- The original request, verbatim (ticket, chat message, meeting note).
- The roles/personas of the system and what each may do.
- Existing behavior: current screens, endpoints, data model, related tests.
- Constraints already fixed by the project (stack, hosting, compliance, guide files).
- Access to a decision-maker who can answer clarifying questions.

## Procedure
1. **Capture the raw request verbatim.** Do not paraphrase yet; keep the source for traceability.
2. **Identify the actor and the outcome.** Ask: who benefits, what do they achieve, why now?
   If the "why" is unknown, ask - the goal often changes the solution.
3. **Write the story** as `As a <role>, I want <capability>, so that <benefit>.` Use a real
   role from the system, never "as a user" when roles differ in permissions.
4. **Check INVEST** (Independent, Negotiable, Valuable, Estimable, Small, Testable). If it
   fails Small or Estimable, split it (see splitting patterns below).
5. **Write acceptance criteria in Given/When/Then.** One scenario per rule. Cover the happy
   path, then each edge: empty, invalid, duplicate, max size, unauthorized role, concurrent
   action, and the failure/rollback path.
6. **Add non-functional requirements (NFRs)** with numbers: response time, data volume,
   availability, security/authorization, audit logging, accessibility, browser/device support,
   retention. "Fast" is not a requirement; "p95 < 500 ms at 50 concurrent users" is.
7. **List assumptions and open questions explicitly.** Mark each `[ASSUMPTION]` or `[QUESTION]`.
8. **Resolve ambiguity before building.** Ask the decision-maker a short, numbered list of
   questions with proposed defaults ("If no answer, I will assume X"). Stop on questions that
   affect data integrity, security, or irreversible actions.
9. **Define out-of-scope items** so scope creep is visible later.
10. **Trace criteria to tests.** Each Given/When/Then maps to at least one automated test name.
11. **Get confirmation** that the story and criteria are accepted, then hand off to planning.

### Splitting patterns (when a story is too big)
| Pattern | Split by | Example |
|---|---|---|
| Workflow steps | Each step of a process | create draft -> submit -> approve |
| Business rule variations | One rule per story | flat discount vs. tiered discount |
| CRUD operations | Create / read / update / delete | "manage items" -> 4 stories |
| Data variations | Input types or sources | CSV import, then XLSX import |
| Happy path first | Defer edge handling | basic export, then large-file export |
| Role | Per permission set | admin view, then restricted view |

## Checklist
- [ ] Original request is quoted and linked.
- [ ] Story names a concrete role, capability, and benefit.
- [ ] Story passes all six INVEST letters (or the failure is noted with a split plan).
- [ ] Every acceptance criterion is in Given/When/Then and is objectively pass/fail.
- [ ] Criteria cover happy path, validation errors, unauthorized access, and at least one edge case.
- [ ] NFRs have measurable thresholds (numbers and units).
- [ ] All assumptions and open questions are listed; blocking questions are answered.
- [ ] Out-of-scope list exists.
- [ ] Each criterion maps to a planned test.
- [ ] Stakeholder confirmation recorded before implementation starts.
- [ ] Work will be closed against the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Ask "what problem does this solve?" before "how?" | Start coding from a one-line request |
| Use real roles ("as a warehouse clerk") | Write "as a user" when roles differ |
| Write one rule per Given/When/Then scenario | Cram five rules into one scenario |
| Put numbers on NFRs ("< 2 s for 10k rows") | Accept "should be fast / secure / easy" |
| Offer a default with each question | Ask open-ended questions that stall work |
| State what is out of scope | Silently expand scope while building |
| Specify the unauthorized and failure paths | Only describe the happy path |
| Describe behavior, not UI widgets or code | Prescribe implementation in the story |

## Examples

**Artifact - story with acceptance criteria**
```gherkin
Story: As an inventory clerk, I want to reserve stock for an order,
       so that two orders cannot claim the same last unit.

Scenario: Reserve available stock
  Given an item with 5 units available
  When I reserve 3 units for order A
  Then the item shows 2 units available
  And a reservation record exists for order A with quantity 3

Scenario: Reject over-reservation
  Given an item with 2 units available
  When I reserve 3 units
  Then I see "Only 2 units available"
  And available stock remains 2

Scenario: Concurrent reservations for the last unit
  Given an item with 1 unit available
  When two clerks reserve 1 unit at the same moment
  Then exactly one reservation succeeds
  And the other receives a conflict message

Scenario: Unauthorized role
  Given I am signed in as a read-only viewer
  When I attempt to reserve stock
  Then the request is rejected with 403 and no stock changes

NFR: reservation completes in < 300 ms p95; every reservation is audit-logged.
Out of scope: automatic re-ordering when stock is low.
```

**Example (Laravel/PHP, Pest) - criteria traced to tests**
```php
it('rejects over-reservation and leaves stock unchanged', function () {
    $item = Item::factory()->create(['available' => 2]);
    actingAs(clerk())->postJson("/items/{$item->id}/reservations", ['quantity' => 3])
        ->assertStatus(422)->assertJsonPath('message', 'Only 2 units available');
    expect($item->fresh()->available)->toBe(2);
});
```

**Example (Node/Express, Jest + supertest) - same criterion**
```js
test('rejects over-reservation and leaves stock unchanged', async () => {
  const item = await createItem({ available: 2 });
  const res = await request(app).post(`/items/${item.id}/reservations`)
    .set('Authorization', clerkToken).send({ quantity: 3 });
  expect(res.status).toBe(422);
  expect((await getItem(item.id)).available).toBe(2);
});
```

**Artifact - clarifying questions with defaults**
```text
Before I build CSV export, please confirm (defaults in brackets):
1. Which roles may export? [Admins and managers only]
2. Max rows per export? [50,000; larger exports run as a background job]
3. Include archived records? [No]
4. Date format? [ISO 8601, UTC]
I will proceed with the defaults for 3-4 if I don't hear back; 1-2 block the work.
```

Template: [user-story-template.md](templates/user-story-template.md)

## Anti-Patterns & Red Flags
- **Solution-as-requirement:** "Add a dropdown" instead of the need it serves.
- **Untestable words:** fast, intuitive, robust, user-friendly, secure, etc. without numbers.
- **Missing negative paths:** no scenario for invalid input, unauthorized role, or failure.
- **Epic disguised as a story:** cannot be estimated or finished in a few days.
- **Hidden assumptions:** agent "fills in the blanks" on permissions or deletion rules.
- **Gold plating:** building extras nobody asked for "while I'm in there".
- **Changing tests to match code** instead of matching the agreed criteria.
- **Conflicting instructions resolved silently** - a request contradicting a project rule must
  be flagged, not quietly "helped" in the risky direction.

## Related Skills
- [Definition of Done](../../_shared/definition-of-done.md)
- [planning-estimation](../../management/planning-estimation/SKILL.md)
- [communication-reporting](../../management/communication-reporting/SKILL.md)
- [testing-strategy](../../robustness-quality/testing-strategy/SKILL.md)
- [feature-implementation](../../development/feature-implementation/SKILL.md)
- [authorization-rbac](../../security-auth/authorization-rbac/SKILL.md)
- [ui-ux-principles](../../design-ux/ui-ux-principles/SKILL.md)
- [system-design](../../architecture/system-design/SKILL.md)
