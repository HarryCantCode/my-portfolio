---
name: defensive-programming
description: >-
  Builds resilient code using boundary validation, guard clauses, idempotency,
  transactions, bounded timeouts, retries with exponential backoff and jitter, circuit
  breakers, and atomic sequence generation. Activate for unreliable I/O or concurrency.
---

# Defensive Programming

## Purpose
Ensure software handles invalid input, partial failures, slow dependencies, duplicate requests, and concurrent writes gracefully without corrupting data or hanging worker pools.

## When to Use
- Implementing endpoints, queue workers, webhooks, or external API integrations.
- Generating unique sequential business codes (e.g. `ORD-2026-0001`).
- Writing retry loops, timeout configs, or fallback paths around network/DB calls.
- Guarding critical domain invariants against impossible or concurrent states.

## Inputs / Prerequisites
- External dependency SLAs, expected failure modes, and timeout budgets.
- Data invariants and uniqueness requirements.

## Procedure
1. **Validate aggressively at trust boundaries.** Parse and coerce untrusted inputs (HTTP, webhooks, CSV imports, env vars) at entry into strict types/schemas; reject invalid shapes immediately with clear errors.
2. **Use guard clauses for preconditions.** Check invariants (`amount > 0`, `status === Pending`, non-null required entities) at the top of functions and fail fast with explicit exceptions.
3. **Make mutations and jobs idempotent.** Design webhook handlers, queue jobs, and payment/allocation APIs so delivering the same message twice produces the same final state (via unique keys, conditional updates, or state-machine guards).
4. **Eliminate `count() + 1` sequence races.** Never compute a sequential business code by counting rows:
   - Use a database `SEQUENCE` / auto-increment, **or** query `MAX(seq)` inside a transaction backed by a `UNIQUE` index with a bounded retry loop (up to 3 attempts) on unique-constraint collision.
5. **Set explicit, finite timeouts on every I/O call.** Configure connect and read timeouts on HTTP clients, DB queries, and locks so one hung upstream cannot exhaust all app threads.
6. **Retry only transient failures on idempotent operations — with exponential backoff + jitter.** Never retry `400`/`401`/`403`/`404` or non-idempotent writes. Add random jitter so retrying clients do not stampede together.
7. **Wrap unstable external dependencies in a circuit breaker** when repeated timeouts occur, failing fast with a safe fallback or queued retry until health recovers.

## Checklist
- [ ] All external inputs (HTTP, files, webhooks, env) are validated strictly at the boundary.
- [ ] Functions assert preconditions via guard clauses before mutating state.
- [ ] Queue jobs and retryable endpoints are idempotent under duplicate delivery.
- [ ] Unique sequential codes use DB sequences or `UNIQUE` constraints + bounded retry (zero `count() + 1`).
- [ ] Every external HTTP/RPC call defines explicit connect and total timeouts.
- [ ] Retries apply only to transient errors, cap max attempts, and use exponential backoff with jitter.
- [ ] Multi-step state updates execute inside atomic transactions.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Enforce `UNIQUE` DB index + retry on sequence generation | Compute codes via `Model::count() + 1` |
| Set connect (e.g. 2s) and total (e.g. 10s) HTTP timeouts | Leave HTTP client timeouts at infinite/default |
| Add random jitter to exponential backoff delays | Retry immediately in a tight `while(true)` loop |
| Check `if ($qty <= 0) throw ...` before business logic | Silently clamp negative inputs to `0` |
| Deduplicate webhooks/jobs via unique event IDs | Process duplicate webhook deliveries twice |

## Examples

**Example (Laravel/PHP) — Atomic code generation with `UNIQUE` index + bounded retry:**
```php
public function createWithCode(array $attributes): Order
{
    return retry(3, function () use ($attributes) {
        return DB::transaction(function () use ($attributes) {
            $year = now()->format('Y');
            $prefix = "ORD-{$year}-";
            $lastCode = Order::where('code', 'like', "{$prefix}%")->lockForUpdate()->max('code');
            $next = $lastCode ? ((int) substr($lastCode, -4)) + 1 : 1;
            $code = $prefix . str_pad((string) $next, 4, '0', STR_PAD_LEFT);

            return Order::create([...$attributes, 'code' => $code]);
        });
    }, 50, fn ($e) => $e instanceof UniqueConstraintViolationException);
}
```

**Example (Python) — Bounded HTTP timeout + exponential backoff with jitter:**
```python
import random, time, httpx

def fetch_with_retry(url: str, max_attempts: int = 3) -> dict:
    for attempt in range(1, max_attempts + 1):
        try:
            resp = httpx.get(url, timeout=httpx.Timeout(connect=2.0, read=5.0))
            if resp.status_code in (429, 502, 503, 504):
                raise httpx.HTTPStatusError("Transient status", request=resp.request, response=resp)
            resp.raise_for_status()
            return resp.json()
        except (httpx.TimeoutException, httpx.HTTPStatusError) as exc:
            if attempt == max_attempts:
                raise
            delay = (0.5 * (2 ** (attempt - 1))) + random.uniform(0, 0.25)
            time.sleep(delay)
```

## Anti-Patterns & Red Flags
- **Unbounded Retries:** `retry(100, ...)` turning a 5-second outage into a 30-minute thread pileup.
- **Retrying Non-Idempotent Calls:** retrying `POST /charges` without an `Idempotency-Key` (double-charging users).
- **Silent Coercion:** converting invalid enum strings or bad numbers into defaults without failing loudly.
- **Swallowing `TimeoutException`:** returning empty success objects instead of surfacing/queuing failure.

## Related Skills
- [Transactions & Integrity](../../database/transactions-integrity/SKILL.md)
- [Error Handling & Logging](../../development/error-handling-logging/SKILL.md)
- [API Design](../../architecture/api-design/SKILL.md)
- [Scalability & Performance](../../architecture/scalability-performance/SKILL.md)
- [Secure Coding (OWASP)](../../security-auth/secure-coding-owasp/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
