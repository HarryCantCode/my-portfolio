# Flaky Test Playbook

A flaky test passes and fails on the same code. Treat it as a bug in the test or the product, never as noise.

## 1. Confirm and reproduce
- Re-run the single test 50-100 times locally or in CI:
  - PHP (Pest/PHPUnit): `for i in $(seq 1 50); do ./vendor/bin/pest --filter=<name> || break; done`
  - Node (Jest): `npx jest -t "<name>" --runInBand` in a loop; also try without `--runInBand`.
  - Python (pytest): `pytest -k <name> --count=50` (pytest-repeat) and `-p randomly` for order.
  - Java (JUnit 5): `@RepeatedTest(50)` temporarily.
- Run the whole suite in random order with a fixed seed; record the failing seed.

## 2. Classify the root cause

| Symptom | Likely cause | Fix |
|---|---|---|
| Fails only when run with others | Shared state, leaked DB rows, static/global caches | Per-test transaction rollback or fresh DB; reset singletons |
| Fails around midnight / month end / DST | Real clock usage | Freeze or inject clock |
| Fails intermittently on async code | Missing `await`, `sleep`-based waits | Await promises; poll with timeout; use fakes |
| Fails on CI only | Different timezone, locale, CPU speed, DB engine | Pin TZ/locale; same container image as CI |
| Fails with ordering assertions | Unordered query results | Add explicit `ORDER BY` or compare as sets |
| Fails with random data | Unseeded faker/random, unique collisions | Seed RNG; use sequences in factories |
| Fails on network | Real external call | Stub at HTTP boundary |

## 3. Act within one working day
1. Fix it if the cause is clear.
2. Otherwise quarantine: tag/skip with a reason, ticket ID, owner, and expiry date. Quarantined tests still run in a nightly non-blocking job.
3. Never add blanket automatic retries to the main suite to hide flakiness. A single retry with reporting is acceptable only for genuinely external E2E tests.

## 4. Prevent
- Track flaky rate per test in CI; fail the build if quarantine list grows beyond an agreed limit.
- Code-review rule: no `sleep`, no real clock, no real network, no order-dependent assertions.
