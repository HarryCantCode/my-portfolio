---
name: api-design
description: >-
  Defines conventions for designing HTTP/REST and GraphQL APIs, including resource
  naming, status codes, versioning, pagination, filtering, error envelopes, and
  idempotency. Activate when creating or modifying API endpoints or contracts.
---

# API Design

## Purpose
Ensure every API endpoint is predictable, backward-compatible, self-consistent, and safe to retry under network failures. Good API contracts decouple client evolution from server internals and eliminate ad-hoc response shapes.

## When to Use
- Designing new REST resources, RPC actions, or GraphQL schemas/mutations.
- Reviewing or modifying existing request/response payloads, status codes, or headers.
- Adding list endpoints that require pagination, sorting, or filtering.
- Implementing payment, order, allocation, or any mutation that clients may retry.

## Inputs / Prerequisites
- Domain entities and ownership boundaries (see [System Design](../system-design/SKILL.md)).
- Consumer requirements (web SPA, mobile app, third-party webhook/SDK, internal service).
- Authentication and authorization rules for each endpoint.

## Procedure
1. **Model resources as nouns, not verbs.** Use plural resource paths (`/orders`, `/orders/{id}/items`). Reserve verb sub-resources (`/orders/{id}/cancel`) only for state transitions that do not fit CRUD.
2. **Enforce strict HTTP method semantics:**
   - `GET` (safe, idempotent): read without side effects.
   - `POST` (non-idempotent unless keyed): create or trigger action.
   - `PUT` (idempotent): full resource replacement; `PATCH` (partial update).
   - `DELETE` (idempotent): remove or transition to deleted state.
3. **Choose an explicit versioning strategy before launch.** Prefer URI prefix (`/api/v1/...`) for public/mobile APIs or vendor header (`Accept: application/vnd.api+json;version=1`). Never break an existing version silently.
4. **Standardize pagination on every collection endpoint.** Never return unbounded arrays:
   - Use **cursor (keyset) pagination** (`?cursor=...&limit=25`) for large, frequently changing feeds.
   - Use **offset pagination** (`?page=2&per_page=25`) only for bounded admin tables needing arbitrary page jumps, capped at a strict max (e.g. `100`).
5. **Support predictable filtering and sorting.** Whitelist allowed filter fields and sort columns (`?status=active&sort=-created_at`). Reject unknown query parameters or unindexed sort fields with `400`/`422`.
6. **Return a single, uniform error envelope.** Include machine-readable `code`, human-safe `message`, optional field-level `errors`, and `request_id` for log correlation. Never expose stack traces or SQL errors.
7. **Require `Idempotency-Key` headers on retry-sensitive `POST` endpoints.** Store `(key, actor_id, request_hash, response_status, response_body)` with a TTL; return the cached response if the same payload repeats, or `409 Conflict` if the key is reused with a different payload.
8. **Document the contract in OpenAPI / GraphQL SDL** and validate payloads against it in automated tests before implementation merges.

## Checklist
- [ ] All endpoints use plural resource nouns and accurate HTTP verbs/status codes (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `422`, `429`).
- [ ] Every list endpoint enforces pagination with a hard maximum page size.
- [ ] Filter and sort parameters are strictly whitelisted on the server.
- [ ] Error responses follow one consistent JSON envelope with `code`, `message`, `errors`, and `request_id`.
- [ ] Retry-sensitive mutations support `Idempotency-Key` and reject payload mismatches with `409`.
- [ ] Breaking contract changes bump the API version or follow an expand-then-deprecate window.
- [ ] Contract schema (OpenAPI/SDL) is updated and matches integration tests.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Return `201 Created` with `Location` header on create | Return `200 OK` with `{ "success": false }` on errors |
| Use ISO-8601 UTC timestamps (`2026-11-28T04:00:00Z`) | Mix local timezones, Unix epochs, and custom date strings |
| Whitelist sortable/filterable fields server-side | Pass raw query string keys directly into ORM `orderBy()` |
| Use cursor pagination for large/append-heavy tables | Allow `?per_page=100000` or unbounded `GET /items` |
| Return `409 Conflict` on state/version collisions | Overwrite concurrent edits silently with `200 OK` |
| Version public APIs cleanly (`/api/v1/`) | Rename or remove response fields in place without notice |

## Examples

**Standard error envelope (JSON):**
```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "One or more fields are invalid.",
    "request_id": "req_01J9Z8K2M4",
    "details": {
      "quantity": ["Must be at least 1."]
    }
  }
}
```

**Example (Laravel/PHP) — FormRequest + API Resource + Idempotency guard:**
```php
public function store(StoreOrderRequest $request, OrderService $service): JsonResponse
{
    $order = $service->create(
        $request->user(),
        $request->validated(),
        $request->header('Idempotency-Key')
    );

    return (new OrderResource($order))
        ->response()
        ->setStatusCode(Response::HTTP_CREATED);
}
```

**Example (Node.js/Express) — Whitelisted sorting + cursor pagination:**
```js
const ALLOWED_SORTS = new Set(['created_at', 'total_cents']);

app.get('/api/v1/orders', async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 25, 100);
    const sort = ALLOWED_SORTS.has(req.query.sort) ? req.query.sort : 'created_at';
    const items = await orderService.list({ cursor: req.query.cursor, limit, sort });
    res.status(200).json({ data: items.rows, meta: { next_cursor: items.nextCursor } });
  } catch (err) {
    next(err);
  }
});
```

## Anti-Patterns & Red Flags
- Returning `200 OK` for validation failures, auth errors, or partial failures.
- Exposing internal auto-increment database details or raw exception messages in error JSON.
- Deeply nested URLs beyond 2 levels (`/orgs/{id}/teams/{id}/projects/{id}/tasks/{id}/comments`).
- Supporting GraphQL without query depth/complexity limits (vulnerable to DoS).
- Mutating state inside `GET` endpoints (breaks HTTP caching, link prefetchers, and crawlers).

## Related Skills
- [System Design](../system-design/SKILL.md)
- [Design Patterns](../design-patterns/SKILL.md)
- [Query Optimization](../../database/query-optimization/SKILL.md)
- [Authorization & RBAC](../../security-auth/authorization-rbac/SKILL.md)
- [Documentation](../../management/documentation/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
