---
name: error-handling-logging
description: >-
  Standardizes domain/infrastructure exceptions, fail-fast boundary checks, structured
  logging with correlation IDs, log levels, and user-safe error responses without
  leaking secrets. Activate when adding error handling, logging, or exception mapping.
---

# Error Handling & Logging

## Purpose
Ensure every failure is surfaced cleanly to the caller with safe, actionable messages while capturing rich, structured context in logs for rapid debugging — without ever leaking secrets, stack traces, or PII.

## When to Use
- Designing or updating exception classes and global HTTP/CLI error handlers.
- Adding `try/catch` blocks, retry logic, or external integration error handling.
- Instrumenting application logs for a new feature, job, or critical path.
- Reviewing error responses for information disclosure risks.

## Inputs / Prerequisites
- API error envelope contract (see [API Design](../../architecture/api-design/SKILL.md)).
- Observability / log aggregation setup (JSON stdout, centralized logs).

## Procedure
1. **Separate domain errors from unexpected faults:**
   - **Domain / Client errors (4xx):** validation failure, conflict (`409`), forbidden (`403`), not found (`404`). Expected; log at `info` or `warn` without paging on-call.
   - **Infrastructure / Bug errors (5xx):** DB outage, null pointer, unhandled exception, upstream 500. Unexpected; log at `error` with stack trace and alert if rate spikes.
2. **Fail fast at boundaries.** Validate inputs and preconditions immediately; throw explicit typed exceptions rather than returning `null`, `false`, or magic `-1` codes that callers forget to check.
3. **Never swallow exceptions silently.** Every `catch` block must do at least one of: translate to a richer domain exception (preserving `cause`), recover safely with a documented fallback + log, or rethrow.
4. **Emit structured JSON logs with correlation IDs.** Every log line on a request or job should include: `timestamp`, `level`, `message`, `request_id` / `trace_id`, `actor_id` (if authenticated), `operation`, and safe context fields.
5. **Use log levels consistently:**
   - `ERROR`: failed operation requiring attention/investigation.
   - `WARN`: degraded but handled (retry triggered, fallback used, rate limit hit).
   - `INFO`: key business/lifecycle milestones (job completed, login locked, deploy started).
   - `DEBUG`: verbose diagnostics disabled in production by default.
6. **Scrub secrets and PII before logging.** Never log passwords, session cookies, JWTs, API keys, TOTP secrets, or full payment/national IDs. Redact authorization headers automatically.
7. **Map exceptions at a single global boundary** so users see safe messages (`"Something went wrong. Reference: req_123"`) while engineers trace the full details in logs via `request_id`.

## Checklist
- [ ] No empty `catch` blocks or silent error swallowing exist in changed code.
- [ ] Exceptions map cleanly at the HTTP/CLI boundary to consistent, user-safe messages and status codes.
- [ ] Production error responses never expose stack traces, SQL queries, file paths, or internal hostnames.
- [ ] Structured logs include `request_id` / `correlation_id`, operation name, and actor ID (when available).
- [ ] Passwords, tokens, secrets, and sensitive PII are redacted/excluded from all log statements.
- [ ] Tests verify both expected 4xx domain errors and graceful handling of simulated dependency failures.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Use typed domain exceptions (`InsufficientStockError`) | Return `false` or `-1` on failure and hope callers check |
| Log structured key-value JSON with `request_id` | Concatenate unstructured strings (`"Failed for " + user`) |
| Show users a safe message + reference ID | Return raw SQL or stack traces in API/HTML responses |
| Preserve original exception as `cause` when wrapping | Catch `Exception` and `throw new Exception("failed")` |
| Redact `Authorization`, `password`, `token` fields | Dump entire raw request bodies or env vars to logs |

## Examples

**Example (Node.js/Express) — Correlation ID middleware + global safe error handler:**
```js
import { randomUUID } from 'crypto';

app.use((req, res, next) => {
  req.id = req.headers['x-request-id'] || randomUUID();
  res.setHeader('X-Request-Id', req.id);
  next();
});

app.use((err, req, res, _next) => {
  const status = err.statusCode || 500;
  logger.error({ request_id: req.id, code: err.code, err: status >= 500 ? err : undefined }, err.message);
  res.status(status).json({
    error: {
      code: status >= 500 ? 'INTERNAL_ERROR' : err.code,
      message: status >= 500 ? 'An unexpected error occurred.' : err.publicMessage,
      request_id: req.id,
    },
  });
});
```

**Example (Laravel/PHP) — Domain exception + structured context logging:**
```php
try {
    $gateway->charge($invoice->id, $invoice->total_cents);
} catch (GatewayTimeoutException $e) {
    Log::warning('payment.gateway_timeout', [
        'request_id' => request()->header('X-Request-Id'),
        'invoice_id' => $invoice->id,
        'error' => $e->getMessage(),
    ]);
    throw new PaymentTemporarilyUnavailableException('Payment service is busy; please retry.', previous: $e);
}
```

## Anti-Patterns & Red Flags
- **Pokemon Exception Handling (`catch (Throwable $e) { return null; }`):** hides bugs and turns outages into silent data loss.
- **Log Spam in Loops:** logging an `ERROR` per item inside a 10,000-row batch instead of aggregating a summary.
- **Logging Sensitive Credentials:** printing full `$request->all()` on auth or password-reset endpoints.
- **Using Exceptions for Normal Control Flow:** throwing/catching to check if an optional record exists instead of querying cleanly.

## Related Skills
- [API Design](../../architecture/api-design/SKILL.md)
- [Debugging & Root Cause](../debugging-root-cause/SKILL.md)
- [Monitoring & Observability](../../devops/monitoring-observability/SKILL.md)
- [Secrets & Config Management](../../security-auth/secrets-config-management/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
