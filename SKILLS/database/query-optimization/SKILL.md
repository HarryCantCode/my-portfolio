---
name: query-optimization
description: >-
  Diagnoses and eliminates slow database queries using EXPLAIN plans, composite and
  covering indexes, eager loading to fix N+1 queries, keyset pagination, and query
  budgets. Activate when queries are slow, lists grow, or adding filtered/sorted views.
---

# Query Optimization

## Purpose
Keep database latency predictable as tables grow from hundreds to millions of rows by inspecting real execution plans, indexing for access patterns, eliminating N+1 loops, and avoiding expensive offset scans.

## When to Use
- Any endpoint or background job exceeds its latency or query-count budget.
- Adding search, filtering, sorting, reporting, or dashboard aggregations.
- Reviewing ORM code that iterates over relationships inside loops.
- Switching large list endpoints from offset pagination to keyset (cursor) pagination.

## Inputs / Prerequisites
- Slow query logs, APM trace, or ORM query counter output.
- Realistic data volume (seeded test/staging dataset; tiny 10-row tables hide full table scans).

## Procedure
1. **Measure query count and total DB time first.** Enable query logging or `N+1` detection in dev/tests (`preventLazyLoading()` or query counter assertions).
2. **Eliminate N+1 queries.** Whenever rendering a list of parent records with child data or counts, eager-load relations (`with(...)`, `select_related`/`prefetch_related`, `include`) or aggregate in a single grouped query.
3. **Inspect `EXPLAIN` / `EXPLAIN ANALYZE` on realistic row counts.** Look for:
   - Full table scans (`type: ALL` in MySQL, `Seq Scan` in Postgres) on large tables.
   - `Using filesort` / `Sort` on unindexed `ORDER BY` columns.
   - High `rows examined` vs `rows returned` ratio.
4. **Design composite indexes using the Leftmost Prefix + Equality-Sort-Range rule:**
   - Put equality filter columns first (`tenant_id, status`), then sort column (`created_at`), then range columns.
   - Add covering indexes when a hot query only needs 2-3 columns.
   - Avoid indexing low-cardinality booleans alone unless paired with selective columns or partial indexes.
5. **Select only needed columns and push aggregation to SQL.** Replace `SELECT *` on wide tables (especially tables with JSON/TEXT blobs) and avoid loading 5,000 rows into app memory just to `.sum()` or `.count()`.
6. **Use keyset (cursor) pagination for deep or large datasets.** `OFFSET 50000` still scans and discards 50,000 rows; filter by `(created_at, id) < (?, ?)` instead.
7. **Re-run `EXPLAIN ANALYZE` after indexing** to prove the planner uses the new index and meets the latency budget.

## Checklist
- [ ] List/detail endpoints execute a bounded, constant number of queries (zero N+1 loops).
- [ ] `EXPLAIN` / `EXPLAIN ANALYZE` confirms selective index usage on all hot filtered/sorted queries.
- [ ] Composite indexes follow equality-before-range/sort column ordering.
- [ ] Queries project only needed columns (no unnecessary `SELECT *` on wide/blob tables).
- [ ] Aggregations (`COUNT`, `SUM`, `AVG`) execute in SQL rather than loading rows into app memory.
- [ ] Large feeds/exports use keyset pagination or chunked streaming rather than deep `OFFSET`.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Eager-load relations (`with('items')`, `prefetch_related`) | Query a relation inside a `foreach` / `.map()` loop |
| Run `EXPLAIN ANALYZE` on realistic table sizes | Assume an index is used because you created it |
| Keep predicates sargable (`created_at >= '2026-01-01'`) | Wrap indexed columns in functions (`WHERE YEAR(created_at) = 2026`) |
| Use keyset pagination (`WHERE id < ? LIMIT 25`) for large tables | Use `OFFSET 100000 LIMIT 25` on production feeds |
| Enforce strict query budgets in integration tests | Let dashboard endpoints fire 150+ SQL queries |

## Examples

**Example (Laravel/PHP) — Fixing N+1 + Sargable date filter + strict query projection:**
```php
// Bad: N+1 on $order->customer + non-sargable YEAR() disables index
$orders = Order::whereRaw('YEAR(created_at) = ?', [2026])->get();
foreach ($orders as $order) {
    $names[] = $order->customer->name;
}

// Good: Eager-loaded, sargable range, selected columns only
$orders = Order::query()
    ->select(['id', 'customer_id', 'total_cents', 'created_at'])
    ->with(['customer:id,name'])
    ->whereBetween('created_at', ['2026-01-01 00:00:00', '2026-12-31 23:59:59'])
    ->orderByDesc('created_at')
    ->limit(50)
    ->get();
```

**Example (SQL / Node.js Prisma) — Composite index + Keyset pagination:**
```sql
-- Composite index supports WHERE tenant_id = ? AND status = ? ORDER BY created_at DESC, id DESC
CREATE INDEX idx_orders_tenant_status_created ON orders (tenant_id, status, created_at DESC, id DESC);
```
```ts
const rows = await prisma.order.findMany({
  where: { tenantId, status: 'OPEN' },
  take: 25,
  skip: cursorId ? 1 : 0,
  cursor: cursorId ? { id: cursorId } : undefined,
  orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
});
```

## Anti-Patterns & Red Flags
- **Functions on Indexed Columns:** `WHERE LOWER(email) = ...` or `DATE(created_at) = ...` causing full table scans.
- **Leading Wildcards:** `LIKE '%term%'` bypassing standard B-Tree indexes (use full-text search or trigram index instead).
- **Over-Indexing:** adding 15 redundant indexes per table, slowing every `INSERT`/`UPDATE`.
- **Silent Lazy Loading in Templates:** Blade/Twig/Jinja templates triggering hidden DB queries while rendering loops.

## Related Skills
- [Schema Design](../schema-design/SKILL.md)
- [Migrations](../migrations/SKILL.md)
- [Scalability & Performance](../../architecture/scalability-performance/SKILL.md)
- [Testing Strategy](../../robustness-quality/testing-strategy/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
