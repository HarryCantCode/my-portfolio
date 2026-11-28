---
name: transactions-integrity
description: >-
  Enforces ACID transactions for multi-record writes, pessimistic (SELECT FOR UPDATE)
  and optimistic locking for finite resources, deadlock avoidance, and atomic sequence
  generation without count()+1 races. Activate on any concurrent or multi-table write.
---

# Transactions & Data Integrity

## Purpose
Guarantee zero partial updates, zero negative stock/over-allocations, and zero duplicate-key race conditions under concurrent traffic by pairing explicit database transactions, row locking, and database constraints.

## When to Use
- Any operation updating more than one row, looping over relations, or touching multiple tables.
- Decrementing finite resources (inventory stock, seat limits, budget caps, equipment slots).
- Generating sequential human-readable IDs or codes (`INV-2026-0001`).
- Enforcing state transitions or uniqueness invariants under concurrent requests.

## Inputs / Prerequisites
- Schema constraints (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `CHECK`) from [Schema Design](../schema-design/SKILL.md).
- Understanding of the database engine's default isolation level (e.g. Postgres `READ COMMITTED` vs MySQL `REPEATABLE READ`).

## Procedure
1. **Wrap every multi-row or multi-table mutation in an atomic transaction.** If step 3 throws, steps 1 and 2 must roll back cleanly. Keep external HTTP/mail calls *outside* the transaction (or trigger after commit) so network latency never holds DB locks open.
2. **Lock finite resources pessimistically (`SELECT ... FOR UPDATE`) before reading and decrementing.** Never read availability outside a transaction, check in PHP/JS/Python, and write back later (classic check-then-act race).
3. **Alternatively use atomic conditional updates** for simple counters: `UPDATE items SET qty = qty - ? WHERE id = ? AND qty >= ?` and verify `affected_rows === 1`.
4. **Prevent `count() + 1` sequence collisions.** Derive sequential codes from a DB sequence or `MAX()` under lock inside a transaction, enforced by a `UNIQUE` index and a bounded retry loop (up to 3 retries on duplicate key error).
5. **Use optimistic locking (`version` column) for long-lived user edit forms** so two users editing the same record do not silently overwrite each other (`409 Conflict`).
6. **Prevent deadlocks by acquiring locks in a consistent deterministic order** (e.g., always sort resource IDs ascending before running `FOR UPDATE`), keeping transactions short, and retrying transient serialization/deadlock errors (`40001` / `1213`).
7. **Enforce invariants at the database layer as the final safety net:** `NOT NULL`, `FOREIGN KEY`, `UNIQUE`, and `CHECK (quantity >= 0)`.

## Checklist
- [ ] Every multi-row or multi-table mutation executes inside a single atomic transaction.
- [ ] No slow external HTTP, SMTP, or file-processing calls execute while holding a DB transaction open.
- [ ] Finite resource checks and decrements use `SELECT ... FOR UPDATE` or atomic `WHERE qty >= ?` updates.
- [ ] Sequential codes/IDs never use `count() + 1`; they rely on DB sequences or `UNIQUE` constraints with retry.
- [ ] Multi-row locks are acquired in sorted ID order to prevent deadlocks.
- [ ] Database constraints (`UNIQUE`, `FOREIGN KEY`, `NOT NULL`, `CHECK`) enforce invariants independently of app code.
- [ ] Concurrency/conflict paths are covered by automated tests.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Lock rows with `lockForUpdate()` inside a transaction | Check `$item->stock >= $qty` before starting a transaction |
| Sort IDs ascending before locking multiple rows | Lock rows in arbitrary request order (causes deadlocks) |
| Dispatch emails/webhooks *after* transaction commit | Send SMTP emails inside `DB::transaction()` |
| Enforce `UNIQUE` and `CHECK` constraints in SQL | Rely purely on application `if` checks for uniqueness |
| Use `version` columns for human edit conflict detection | Allow last-write-wins to overwrite unseen user edits |

## Examples

**Example (Laravel/PHP) — Transactional multi-table update + `lockForUpdate()` on stock:**
```php
DB::transaction(function () use ($resourceId, $qty, $actor) {
    $resource = Resource::query()->lockForUpdate()->findOrFail($resourceId);
    if ($resource->available_qty < $qty) {
        throw ValidationException::withMessages(['quantity' => 'Insufficient available quantity.']);
    }

    $resource->decrement('available_qty', $qty);
    Allocation::create([
        'resource_id' => $resource->id,
        'quantity' => $qty,
        'created_by' => $actor->id,
    ]);
});
```

**Example (Node.js/Prisma) — Atomic conditional update + post-commit side effect:**
```ts
const updated = await prisma.$transaction(async (tx) => {
  const result = await tx.inventory.updateMany({
    where: { id: itemId, availableQty: { gte: qty } },
    data: { availableQty: { decrement: qty } },
  });
  if (result.count === 0) {
    throw new ConflictError('Insufficient inventory.');
  }
  return tx.reservation.create({ data: { itemId, qty, userId } });
});

await eventBus.publishAfterCommit('reservation.created', { id: updated.id });
```

## Anti-Patterns & Red Flags
- **Check-Then-Act Without Lock:** `if (exists())` followed by `insert()` without `UNIQUE` constraint or lock.
- **Long-Lived Transactions:** wrapping file uploads, PDF generation, or external API calls inside `BEGIN ... COMMIT`.
- **Swallowing Rollback Failures:** catching exceptions inside a transaction and returning normally (commits partial state!).
- **Missing `afterCommit` on Queue Jobs:** dispatching a worker inside a transaction that runs *before* the DB transaction commits and gets `RecordNotFound`.

## Related Skills
- [Schema Design](../schema-design/SKILL.md)
- [Defensive Programming](../../robustness-quality/defensive-programming/SKILL.md)
- [Validation Gate](../../robustness-quality/validation-gate/SKILL.md)
- [Design Patterns](../../architecture/design-patterns/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
