---
name: code-review
description: >-
  Provides a structured code review checklist covering correctness, security,
  concurrency, performance, readability, and tests with clear severity levels.
  Activate when reviewing a PR/diff or performing a self-review before handoff.
---

# Code Review

## Purpose
Catch defects, security holes, concurrency hazards, and maintainability traps early while keeping feedback objective, actionable, and respectful. A thorough review verifies *what could break in production*, not personal formatting preferences.

## When to Use
- Reviewing a teammate's or agent's pull request / diff.
- Self-reviewing your own `git diff` before running final validation or requesting commit approval.
- Auditing a high-risk area (auth, payments, migrations, concurrency).

## Inputs / Prerequisites
- Complete diff (`git diff` or PR), linked requirement/story, and CI/test results.
- Understanding of system guardrails and conventions.

## Procedure
1. **Verify context and scope first.** Read the linked story/requirements. Confirm the PR is small enough to review properly and does not mix unrelated changes.
2. **Check CI / automated checks before reading line-by-line.** Do not spend human review time on formatting or lint errors machines catch.
3. **Review in risk-priority passes:**
   - **Pass 1 — Correctness & Edge Cases:** Does it satisfy requirements? What happens on null, empty, boundary, duplicate, or failure inputs?
   - **Pass 2 — Security & Auth:** Server-side auth/policy on every mutation? Ownership/tenant scoping (no IDOR)? Input validation & output encoding? No exposed secrets or debug routes?
   - **Pass 3 — Data & Concurrency:** Multi-table writes inside transactions? Row locks on finite resources? Safe reversible migrations? N+1 queries avoided?
   - **Pass 4 — Architecture & Readability:** Thin controllers, cohesive services, clear names, shallow nesting?
   - **Pass 5 — Tests:** Do tests prove behavior and edge cases rather than mocking everything away?
4. **Label every comment with a clear severity:**
   - `[Blocker]`: security flaw, data corruption, missing auth, broken logic, failing/missing critical test. Must fix before merge.
   - `[Major]`: performance risk (N+1), missing transaction, poor abstraction causing future bugs. Should fix before merge.
   - `[Minor]`: clearer naming, small refactor, extra edge-case test. Fix or track.
   - `[Nit]`: optional style/wording preference; never block a PR on nits.
5. **Explain the "why" and suggest a concrete fix** for every Blocker/Major comment. Critique the code, never the author.
6. **Approve explicitly** only when zero Blockers remain and verification evidence is attached.

## Checklist
- [ ] Automated tests, migrations, and linters passed on the latest revision.
- [ ] All acceptance criteria and error/edge paths are covered.
- [ ] Every mutating endpoint enforces authentication, server-side authorization, and validation.
- [ ] Multi-row writes use transactions; finite-resource updates use locking or atomic operations.
- [ ] No N+1 queries, unbounded lists, or unindexed hot filters were introduced.
- [ ] No hardcoded secrets, PII in logs, or unauthenticated debug routes exist.
- [ ] Diff contains no unrelated edits, dead code, or missing documentation updates.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Prioritize security, data integrity, and correctness first | Nitpick variable names while missing an IDOR or SQL injection |
| Prefix comments with `[Blocker]`, `[Major]`, `[Minor]`, `[Nit]` | Leave ambiguous comments where the author guesses what blocks merge |
| Ask curious questions ("What happens if X is concurrent?") | Write condescending remarks ("Why would you ever do this?") |
| Acknowledge clever fixes or clean abstractions | Leave only negative comments on large PRs |
| Automate style checks with ESLint/Pint/Ruff | Debate whitespace or import order in PR comments |

## Examples

**Example (Constructive Review Comments Across Stacks):**
```markdown
[Blocker] Security / IDOR (`OrderController.php:42`)
`Order::findOrFail($id)` fetches by raw ID without checking `$this->authorize('view', $order)`
or scoping by `$request->user()->tenant_id`. Any logged-in user can read another tenant's order.
Suggestion: Add `$this->authorize('view', $order)` and cover cross-tenant access in a feature test.

[Major] Concurrency (`InventoryService.js:88`)
`const stock = await Stock.findByPk(id)` followed by `stock.decrement(...)` runs without a
transaction or row lock (`FOR UPDATE`), allowing negative inventory under concurrent requests.
Suggestion: Wrap in `sequelize.transaction` with `lock: t.LOCK.UPDATE` and assert `qty >= amount`.

[Nit] Readability (`utils.py:19`)
Consider renaming `d` to `daysRemaining` for clarity. Non-blocking.
```

## Anti-Patterns & Red Flags
- **Rubber-Stamping:** approving a 600-line PR with "LGTM" two minutes after it opens.
- **Bikeshedding:** 20 comments about minor naming while ignoring missing tests or broken transactions.
- **Moving Goalposts:** requesting major redesigns unrelated to the PR's stated scope late in review.
- **Reviewing Without Running/Checking Tests:** trusting "works on my machine" without CI or test output.

## Related Skills
- [Clean Code Standards](../clean-code-standards/SKILL.md)
- [Secure Coding (OWASP)](../../security-auth/secure-coding-owasp/SKILL.md)
- [Authorization & RBAC](../../security-auth/authorization-rbac/SKILL.md)
- [Transactions & Integrity](../../database/transactions-integrity/SKILL.md)
- [Validation Gate](../../robustness-quality/validation-gate/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
