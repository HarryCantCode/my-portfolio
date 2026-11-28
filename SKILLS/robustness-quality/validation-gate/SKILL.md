---
name: validation-gate
description: >-
  Enforces a mandatory 6-stage verification and self-refinement pipeline before any
  code, migration, or configuration change is declared complete. Activate at the end
  of every implementation, bug fix, or refactoring task before reporting to the user.
---

# Validation Gate

## Purpose
Ensure zero work is ever delivered on assumptions. Every change must pass schema alignment, live migration execution, automated tests in the real runtime, concurrency/security guardrail audits, and formatting checks before reporting completion.

## When to Use
- Before reporting **any** code change, bug fix, migration, or configuration edit as done.
- After resolving conflicts or applying review feedback.
- Whenever handing off a completed slice to CI, a reviewer, or the user.

## Inputs / Prerequisites
- Completed code, migration, and test changes.
- Access to the project's real execution runtime (Docker container, VM, or configured toolchain).

## Procedure
Execute all 6 stages in order; if any stage fails, enter Stage 6 (Refinement Loop) and re-verify from the affected stage forward:

```
[1. Static & Schema Sanity] -> [2. Live Migration Sync] -> [3. Automated Test Suite]
             |                                                         |
             +----------- [6. Refinement Loop until all green] <-------+
             |                                                         |
[5. Format & Lint Check]   <- [4. Concurrency & Security Audit] <------+
```

1. **Stage 1 — Static & Schema Sanity Check:**
   - Verify ORM models (`$fillable`, `casts()`, fields, relations) match the latest migrations.
   - Verify request validators, policies/guards, and frontend forms match required/optional columns.
2. **Stage 2 — Database Migration Synchronization:**
   - Execute pending migrations directly inside the running app runtime/container.
   - Run migration status (`migrate:status`, `alembic current`, `prisma migrate status`) and confirm zero pending migrations remain.
3. **Stage 3 — Automated Test Execution:**
   - Run the feature/unit tests covering modified behavior inside the real runtime/container.
   - Run adjacent suites for shared components (auth, permissions, core entities) to catch regressions.
4. **Stage 4 — Concurrency, Security & Architecture Audit:**
   - Confirm multi-row/multi-table writes are wrapped in an atomic transaction.
   - Confirm finite-resource decrements use row locks (`SELECT ... FOR UPDATE`) or atomic updates.
   - Confirm zero `count() + 1` sequence/code generation; verify `UNIQUE` constraints + retry/atomic sequences.
   - Confirm thin controllers, server-side policy checks on every mutation, encrypted sensitive fields, non-destructive lockouts, and zero unauthenticated debug/migration routes.
5. **Stage 5 — Formatter, Linter & Static Analysis:**
   - Run code formatter check (`pint --test`, `prettier --check`, `ruff check`, `eslint`) and static analyzer (`phpstan`, `tsc --noEmit`, `mypy`). Fix issues cleanly.
6. **Stage 6 — The Refinement Loop:**
   - If any test or check fails, read the exact stack trace and DB state.
   - Distinguish a **real bug** (fix application code) from an **outdated test expectation** (update assertion only when an approved spec changed, and explain why).
   - Never report done while any check is failing; report exact commands executed and observed counts/outputs.

## Checklist
- [ ] Models, DTOs, validators, and migrations match column names, nullability, and types.
- [ ] Migrations executed in the target runtime with zero pending migrations remaining.
- [ ] Affected unit and integration/feature test suites passed in the real runtime after the final edit.
- [ ] Diff audited for transactions, row locks, atomic IDs, server-side authorization, and zero debug routes.
- [ ] Formatter, linter, and static analysis passed with zero errors after the final edit.
- [ ] Exact commands run and observed pass/fail counts are ready for the final report.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Run tests and migrations inside the real container/runtime | Say "tests should pass" without executing them |
| Re-run affected suites *after* your final edit or formatting fix | Report stale test results from before your last edit |
| Report exact commands, file scope, and observed counts | Extrapolate partial/filtered runs as full suite passes |
| Inspect DB state and migrations when schema changed | Edit existing applied migrations silently |
| Fix root causes when tests fail | Delete, skip, or weaken assertions to force green |

## Examples

**Example (Laravel/Docker) — Full validation sequence:**
```bash
docker exec app-container php artisan migrate --no-interaction
docker exec app-container php artisan migrate:status
docker exec app-container ./vendor/bin/pest tests/Feature/OrdersTest.php tests/Feature/AuthTest.php
docker exec app-container ./vendor/bin/pint --test
```

**Example (Node.js/Docker) — Full validation sequence:**
```bash
docker compose exec api npx prisma migrate deploy
docker compose exec api npx prisma migrate status
docker compose exec api npm test -- tests/orders.test.ts tests/auth.test.ts
docker compose exec api npm run lint && npm run typecheck
```

## Anti-Patterns & Red Flags
- **Skipping Migrations in Container:** testing against a stale database schema while writing new migration files.
- **Running Only Mocked Unit Tests:** missing real SQL constraint errors, serialization bugs, or middleware wiring.
- **Formatting After Testing Without Re-Running:** auto-formatters can occasionally alter syntax or imports; always verify after the final edit.
- **Hiding Failures:** omitting skipped tests or unverified parts in the completion summary.

## Related Skills
- [Testing Strategy](../testing-strategy/SKILL.md)
- [Feature Implementation](../../development/feature-implementation/SKILL.md)
- [Transactions & Integrity](../../database/transactions-integrity/SKILL.md)
- [Migrations](../../database/migrations/SKILL.md)
- [Communication & Reporting](../../management/communication-reporting/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
