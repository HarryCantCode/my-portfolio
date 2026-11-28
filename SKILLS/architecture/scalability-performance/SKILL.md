---
name: scalability-performance
description: >-
  Guides performance optimization and scaling using profiling, performance budgets,
  caching, background queues, N+1 elimination, horizontal scaling, and rate limiting.
  Activate when endpoints/pages are slow or load is expected to grow significantly.
---

# Scalability & Performance

## Purpose
Achieve predictable low latency and high throughput through measurement first, eliminating bottlenecks in queries, blocking I/O, and uncached hot paths before adding complex infrastructure.

## When to Use
- Endpoint p95 latency, memory usage, or database CPU crosses its budget.
- Adding heavy work (PDF/CSV exports, emails, webhooks, AI calls, image processing) to a request path.
- Introducing caching, job queues, read replicas, or rate limiting.
- Preparing an application for horizontal scaling across multiple instances.

## Inputs / Prerequisites
- Baseline metrics or profiling output (p50/p95/p99 latency, query count, query time, memory).
- Defined performance budgets (e.g. API p95 < 250 ms, <= 15 DB queries per page).

## Procedure
1. **Measure before optimizing.** Capture timing breakdown (DNS/TLS, app CPU, DB queries, external HTTP, serialization) using a profiler or APM trace. Fix the dominant bottleneck first.
2. **Eliminate N+1 queries and over-fetching.** Eager-load relations, select only needed columns, and push aggregations (`COUNT`, `SUM`) to the database rather than iterating collections in memory.
3. **Move slow or flaky work off the request thread.** Anything taking > 200 ms or calling third-party APIs (mail, webhooks, report generation) belongs in a background queue with retries and a dead-letter queue.
4. **Apply caching with explicit invalidation rules:**
   - Cache expensive, read-heavy, tolerant-of-staleness data (lookups, aggregates, rendered fragments).
   - Define TTL **and** event-based invalidation on writes.
   - Protect hot keys from **cache stampedes** using single-flight locks or probabilistic early refresh.
5. **Keep application servers stateless for horizontal scaling.** Store sessions, uploaded files, and rate-limit counters in shared stores (Redis, object storage, DB) — never on local app disk or in-process memory.
6. **Protect capacity with rate limiting and backpressure.** Apply per-IP and per-actor rate limits (token bucket / sliding window) on auth, search, and expensive endpoints; set bounded queue sizes and connection pools.
7. **Re-measure under realistic load** after each change to prove the optimization helped and introduced no correctness regression.

## Checklist
- [ ] Performance budget is documented (e.g. target p95 latency and max queries per request).
- [ ] Baseline and post-change measurements are recorded (no blind "optimizations").
- [ ] Hot list/detail endpoints have zero N+1 queries and enforce pagination.
- [ ] Blocking external calls and heavy exports run asynchronously via a background queue.
- [ ] Every cache entry has a bounded TTL, a key version/prefix, and a clear invalidation strategy.
- [ ] Application nodes hold no local state (sessions, uploads, locks) preventing horizontal scaling.
- [ ] Public and expensive endpoints enforce rate limits returning `429 Too Many Requests` with `Retry-After`.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Profile real traffic or realistic seed volume first | Guess bottlenecks or micro-optimize cold code |
| Use atomic lock / single-flight on expensive cache misses | Let 500 concurrent requests recompute the same cache key |
| Offload email, PDF, and webhook calls to a queue | Block HTTP workers waiting on third-party SMTP/APIs |
| Store sessions and uploads in Redis / object storage | Store sessions or user files on a single container's disk |
| Set bounded timeouts on every DB/HTTP/cache client | Use infinite timeouts that exhaust worker pools |

## Examples

**Example (Laravel/PHP) — Offload report export + cache with stampede lock:**
```php
// 1) Cache aggregate with atomic lock to avoid stampede
$summary = Cache::lock('dashboard:summary:rebuild', 10)->block(5, function () {
    return Cache::remember('dashboard:summary:v1', now()->addMinutes(5), fn () => $this->computeSummary());
});

// 2) Dispatch heavy export instead of blocking HTTP request
GenerateExportJob::dispatch($request->user()->id, $filters)->onQueue('exports');
return response()->json(['status' => 'queued'], Response::HTTP_ACCEPTED);
```

**Example (Node.js/Express + Redis) — Rate limiter + cache-aside pattern:**
```js
import rateLimit from 'express-rate-limit';

export const searchLimiter = rateLimit({
  windowMs: 60_000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

async function getCachedStats(key, loader) {
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);
  const fresh = await loader();
  await redis.set(key, JSON.stringify(fresh), 'EX', 300);
  return fresh;
}
```

## Anti-Patterns & Red Flags
- **Premature Microservices / Sharding:** adding distributed complexity for traffic one indexed DB handles easily.
- **Unbounded In-Memory Caching:** per-process maps that grow until OOM and drift out of sync across nodes.
- **Caching Sensitive User Data Under Shared Keys:** forgetting tenant/user ID in the cache key (data leak).
- **Queue Jobs Passing Whole ORM Models:** serialize IDs instead and re-fetch fresh state inside the worker.
- **Missing `Retry-After` or Silent Throttling:** clients retry immediately in a tight loop and worsen load.

## Related Skills
- [System Design](../system-design/SKILL.md)
- [Query Optimization](../../database/query-optimization/SKILL.md)
- [Defensive Programming](../../robustness-quality/defensive-programming/SKILL.md)
- [Responsive Frontend](../../design-ux/responsive-frontend/SKILL.md)
- [Monitoring & Observability](../../devops/monitoring-observability/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
