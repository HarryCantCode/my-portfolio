---
name: migrations
description: >-
  Manages safe, reversible database schema and data migrations, immediate runtime
  execution and status verification, expand-migrate-contract zero-downtime patterns,
  and ORM model synchronization. Activate whenever changing database schemas or data.
---

# Database Migrations

## Purpose
Evolve database schemas reliably across every environment without downtime, broken rollbacks, drift between models and tables, or unexecuted pending migrations.

## When to Use
- Adding, altering, or dropping tables, columns, indexes, or constraints.
- Backfilling or transforming existing production rows (data migrations).
- Reviewing a PR that includes schema changes or zero-downtime rollout constraints.

## Inputs / Prerequisites
- Target schema design (see [Schema Design](../schema-design/SKILL.md)).
- Access to the project's live runtime/container database to run and verify migrations.

## Procedure
1. **Never edit an already-applied/committed migration.** Create a new forward migration instead so every environment (local, CI, staging, prod) applies the exact same sequence.
2. **Keep schema migrations and data backfills separate.** Large data updates inside schema migrations can hold table locks for minutes; run data backfills in chunked, idempotent jobs or dedicated scripts.
3. **Write a reversible `down()` method whenever possible.** If a migration drops data or cannot be cleanly reversed, document the backup/restore requirement explicitly.
4. **Use Expand-Migrate-Contract for zero-downtime breaking changes:**
   - **Expand:** add new nullable column/table; deploy code writing to both old and new.
   - **Migrate:** backfill historical rows in small batches; verify parity.
   - **Contract:** switch reads to new column, enforce `NOT NULL`, deploy code removing old references, then drop old column in a final migration.
5. **Sync ORM models and validators immediately** in the same change (`$fillable`, `casts()`, entity properties, DTOs, FormRequests).
6. **Execute migrations immediately in the target runtime and verify status.** Never write a migration file without running it and confirming zero pending migrations (`migrate:status`).
7. **Test rollback and re-apply locally** (`migrate:rollback --step=1 && migrate`) before finalizing.

## Checklist
- [ ] New changes live in new timestamped/numbered migration files (no edits to previously applied migrations).
- [ ] Schema changes and large data backfills are separated and chunked.
- [ ] `down()` reverses the `up()` change cleanly (or irreversible data loss is documented with a backup requirement).
- [ ] Breaking renames/drops use the Expand-Migrate-Contract pattern when zero-downtime is required.
- [ ] ORM models (`$fillable`, `casts()`, types) and validators match every added/altered column.
- [ ] Migrations were executed in the real runtime/container and migration status shows zero pending entries.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Create a new migration to fix an earlier mistake on main | Edit an already-pushed migration file in place |
| Run `migrate` + `migrate:status` immediately in container | Leave migrations unexecuted and assume tests will pass |
| Add new columns nullable first, backfill, then constrain | Add `NOT NULL` without a default on a 10M-row table |
| Update model `$fillable`, `casts()`, and tests in the same PR | Add a DB column and forget to whitelist it on the model |
| Execute migrations via CLI / deploy pipeline only | Expose HTTP routes that run migrations |

## Examples

**Example (Laravel/PHP) — Reversible migration + model sync:**
```php
// database/migrations/2026_11_28_000001_add_locked_until_to_users_table.php
public function up(): void
{
    Schema::table('users', function (Blueprint $table) {
        $table->timestamp('locked_until')->nullable()->after('failed_attempts');
        $table->index('locked_until');
    });
}

public function down(): void
{
    Schema::table('users', function (Blueprint $table) {
        $table->dropIndex(['locked_until']);
        $table->dropColumn('locked_until');
    });
}
```

**Example (Python/Alembic) — Expand-Contract column rename:**
```python
# Step 1 (Expand): add new column without breaking running v1 app code
def upgrade():
    op.add_column("invoices", sa.Column("reference_code", sa.String(64), nullable=True))
    op.create_index("ix_invoices_reference_code", "invoices", ["reference_code"], unique=True)

def downgrade():
    op.drop_index("ix_invoices_reference_code", table_name="invoices")
    op.drop_column("invoices", "reference_code")
```

## Anti-Patterns & Red Flags
- **Ghost Columns / Model Drift:** code reads/writes a column that only exists on one developer's local DB because a migration was skipped or edited in place.
- **Unchunked Backfill in Migration:** `UPDATE orders SET ...` across millions of rows holding locks and timing out deploys.
- **Destructive `DROP COLUMN` Before Code Deploy:** old running app containers crash querying the dropped column during rolling deploy.
- **Empty `down()` on Additive Migrations:** making emergency rollbacks manual and error-prone.

## Related Skills
- [Schema Design](../schema-design/SKILL.md)
- [Backup & Recovery](../backup-recovery/SKILL.md)
- [Environments & Deployment](../../devops/environments-deployment/SKILL.md)
- [Validation Gate](../../robustness-quality/validation-gate/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
