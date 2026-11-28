# Universal Definition of Done (DoD)

Every skill in this library links back here. A task is **not done** until every applicable item below is verifiably true. "It should work" is not evidence — command output, test results, and diffs are.

> Principle: **Never deliver on assumptions.** Execute, observe, verify, then report.

---

## 1. Correctness
- [ ] The change satisfies every stated acceptance criterion (list each one and how it was verified).
- [ ] Edge cases were considered: empty input, max size, null/missing, duplicate, concurrent request, unauthorized user.
- [ ] No unrelated behavior changed (diff reviewed line by line).

## 2. Tests
- [ ] New or changed behavior is covered by automated tests (unit and/or integration).
- [ ] A bug fix includes a regression test that **failed before** the fix and **passes after**.
- [ ] The affected test suites were **actually executed** in the project's real runtime (container, VM, CI image) and pass.
- [ ] No tests were deleted or weakened to make the suite green; changed assertions are justified by an approved spec change.

## 3. Data & Schema
- [ ] Every new/changed migration was **executed**, not just written; migration status shows nothing pending.
- [ ] Model/entity definitions (mass-assignable fields, casts, types) match the physical schema.
- [ ] Multi-row / multi-table writes run inside a single transaction.
- [ ] Finite resources (stock, seats, capacity) are read-and-decremented under a row lock or atomic update.
- [ ] No sequence/ID generation via `count() + 1`; unique constraints exist and duplicates are retried or rejected.
- [ ] Destructive migrations have a tested rollback or a documented backup/restore path.

## 4. Security
- [ ] Every mutating endpoint is authenticated **and** authorized at the server (policy/guard), not just hidden in the UI.
- [ ] All input is validated server-side; output is encoded for its context (HTML, SQL, shell, URL).
- [ ] No secrets, tokens, or passwords are committed, logged, or echoed to users.
- [ ] Sensitive fields are hashed (passwords) or encrypted at rest (tokens, 2FA secrets, PII where required).
- [ ] No unauthenticated maintenance/debug routes exist.

## 5. Code Quality
- [ ] Linter/formatter and static analysis pass with zero new warnings.
- [ ] Controllers/handlers are thin; business logic lives in services/domain layer.
- [ ] Names reveal intent; no dead code, commented-out blocks, or stray debug output.
- [ ] Errors are handled deliberately: logged with context, surfaced to users with safe messages.

## 6. Operability
- [ ] Configuration comes from environment, with safe defaults; new variables documented in `.env.example` (or equivalent).
- [ ] Logs/metrics exist for new critical paths; failures are observable.
- [ ] Caches were cleared/rebuilt if config, routes, or views changed.

## 7. UX (if user-facing)
- [ ] Loading, empty, error, and success states are all designed and implemented.
- [ ] Meets accessibility basics: keyboard navigable, labeled inputs, sufficient contrast.
- [ ] Works at mobile, tablet, and desktop breakpoints.

## 8. Documentation & Communication
- [ ] README/ADR/API docs/changelog updated where behavior or contracts changed.
- [ ] The final report states: what changed, which commands/tests were run, their exact results, and any known limitations.
- [ ] Commits/pushes happen **only after explicit user confirmation**, using a conventional commit message.

---

## The Refinement Loop
```
implement → verify → (any check fails?) → find ROOT cause → fix → re-verify → … → all green → report
```
- Distinguish a **real bug** (fix the code) from an **outdated expectation** (update the test to the approved spec — and say so).
- Never report "done" while any check is red. If something cannot be verified, say so explicitly.
