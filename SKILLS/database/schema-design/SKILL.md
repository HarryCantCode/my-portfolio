---
name: schema-design
description: >-
  Designs relational schemas that are correct by construction: normalized tables, explicit keys,
  enforced constraints, deliberate data types, audit columns, and soft-delete policy. Activate when
  creating new tables, adding columns or relationships, reviewing an ERD, or when data-quality bugs
  suggest the schema is not enforcing the rules the application assumes.
---

# Schema Design

## Purpose
Make the database the authoritative guardian of data shape and invariants. A good schema makes invalid
states unrepresentable, keeps queries simple, and survives years of feature changes. Application code
validates for UX; the schema enforces for truth.

## When to Use
- Designing tables for a new feature, module, or service.
- Adding a column, relationship, status field, or lookup table.
- Reviewing a migration or ERD before it is merged.
- Investigating duplicates, orphans, impossible states, or rounding errors in stored data.

## Inputs / Prerequisites
- Requirements / acceptance criteria describing entities, relationships, and lifecycle (states, deletion rules).
- Expected volumes and dominant access patterns (top reads/writes, filters, sorts).
- The project's existing conventions file (naming, key type, timestamp style). Follow it over this skill where they differ.
- Target engine and version (PostgreSQL, MySQL/MariaDB, SQL Server, SQLite) - types and features differ.

## Procedure
1. **List entities and relationships.** Write each as `A 1--* B` or `A *--* B`. Every `*--*` becomes a junction table with its own key and a composite unique constraint on the pair.
2. **Normalize to 3NF for transactional data.** Each non-key column depends on the key, the whole key, and nothing but the key. Remove repeating groups (`phone1, phone2`) into child tables.
3. **Denormalize only with a written reason.** Allowed for read models, reporting tables, or hot counters - and only with a named owner of consistency (trigger, transaction, or rebuild job). Record it in an ADR.
4. **Choose primary keys.** Use a surrogate key (`bigint` identity or UUIDv7/ULID if IDs are generated client-side or exposed publicly). Never use mutable business data (email, code) as the PK.
5. **Declare every foreign key in the database** with an explicit `ON DELETE` rule: `RESTRICT` (default for business data), `CASCADE` (only for owned children with no independent meaning), `SET NULL` (optional links).
6. **Encode business uniqueness as UNIQUE constraints** (e.g. `(tenant_id, code)`). For soft-deleted tables use a partial/filtered unique index (`WHERE deleted_at IS NULL`) or include a generated column, per engine.
7. **Pick precise data types.** Money -> `DECIMAL(p,s)` or integer minor units, never float. Timestamps -> timezone-aware type or UTC by convention. Booleans -> boolean, not `'Y'/'N'`. Bounded text -> `VARCHAR(n)` with a reason for `n`.
8. **Constrain status/category fields.** Use a lookup table (when values change at runtime or carry metadata) or a native enum / `CHECK` constraint (when values are fixed in code). Never free-text.
9. **Add NOT NULL by default.** A nullable column must have a documented meaning for `NULL`.
10. **Add audit columns** to every business table: `created_at`, `updated_at`, and where users act, `created_by`, `updated_by` (FKs to the user table, nullable for system actions). Fill them in one place (model hook, base repository, or trigger), not ad hoc.
11. **Decide the delete policy per table.** Soft delete (`deleted_at`) for records with legal, audit, or historical value; hard delete for ephemeral data (sessions, tokens, caches). Ensure default queries exclude soft-deleted rows.
12. **Index for known access paths.** Index every FK column (not automatic in all engines), every frequent `WHERE`/`ORDER BY` column, and design composite indexes in filter order. See [query-optimization](../../database/query-optimization/SKILL.md).
13. **Apply naming conventions** from [references/naming-conventions.md](references/naming-conventions.md) consistently.
14. **Protect sensitive columns.** Hash passwords; encrypt tokens/secrets/PII at rest where required; never store what you do not need.
15. **Write it as a migration and execute it** following [migrations](../../database/migrations/SKILL.md); fill [templates/table-design-review.md](templates/table-design-review.md) for non-trivial tables.

## Checklist
- [ ] Every table has a primary key; no business data used as PK.
- [ ] Every relationship column has a database-level FOREIGN KEY with an explicit `ON DELETE` rule.
- [ ] Every FK column and every frequent filter/sort column is indexed.
- [ ] Business uniqueness rules exist as UNIQUE constraints/indexes (soft-delete aware where needed).
- [ ] No float/real columns hold money or quantities requiring exact arithmetic.
- [ ] Status/type columns are constrained (enum, CHECK, or FK to lookup table).
- [ ] Each nullable column has a documented meaning for NULL.
- [ ] Business tables carry `created_at`/`updated_at` (+ `created_by`/`updated_by` where users act).
- [ ] Delete policy (soft vs hard) is stated per table and default queries respect it.
- [ ] Any denormalization has an ADR and a named consistency mechanism.
- [ ] Model/entity definitions match the physical schema (types, fillable/allowed fields, casts).
- [ ] The [Definition of Done](../../_shared/definition-of-done.md) data and schema section is satisfied.

## Do / Don't
| Do | Don't |
|---|---|
| `amount DECIMAL(12,2) NOT NULL` | `amount FLOAT` or `amount VARCHAR` |
| `status` constrained by enum/CHECK/lookup FK | `status VARCHAR(255)` accepting any text |
| FK with `ON DELETE RESTRICT` on business parents | Rely on the ORM alone to keep relations valid |
| `UNIQUE (tenant_id, code)` | Check uniqueness only with a `SELECT` before insert |
| Junction table `order_items(order_id, product_id)` + unique pair | Comma-separated ID lists in a text column |
| Store UTC timestamps; convert at the edge | Store local time without zone information |
| Compute totals in queries/services, or cache with invalidation | Store a derived total that silently drifts |
| Soft delete records with audit value | Soft delete everything, including sessions and tokens |

## Examples
Example (SQL, PostgreSQL):
```sql
CREATE TABLE invoices (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  account_id   BIGINT NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
  number       VARCHAR(32) NOT NULL,
  status       VARCHAR(16) NOT NULL CHECK (status IN ('draft','issued','paid','void')),
  total        NUMERIC(12,2) NOT NULL CHECK (total >= 0),
  created_by   BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  updated_by   BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at   TIMESTAMPTZ NULL
);
CREATE INDEX idx_invoices_account_id ON invoices(account_id);
CREATE UNIQUE INDEX uq_invoices_account_number_live
  ON invoices(account_id, number) WHERE deleted_at IS NULL;
```

Example (Laravel/PHP migration):
```php
Schema::create('invoices', function (Blueprint $t) {
    $t->id();
    $t->foreignId('account_id')->constrained()->restrictOnDelete();
    $t->string('number', 32);
    $t->enum('status', ['draft', 'issued', 'paid', 'void'])->default('draft');
    $t->decimal('total', 12, 2);
    $t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
    $t->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
    $t->timestamps();
    $t->softDeletes();
    $t->unique(['account_id', 'number']);
});
```

Example (Django/Python model):
```python
class Invoice(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft"; ISSUED = "issued"; PAID = "paid"; VOID = "void"
    account = models.ForeignKey("Account", on_delete=models.PROTECT, db_index=True)
    number = models.CharField(max_length=32)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.DRAFT)
    total = models.DecimalField(max_digits=12, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["account", "number"], name="uq_invoice_account_number"),
            models.CheckConstraint(check=models.Q(total__gte=0), name="ck_invoice_total_nonneg"),
        ]
```
Note: Django `choices` are not enforced by the DB; add a `CheckConstraint` if the DB must reject bad values.

## Anti-Patterns & Red Flags
- **EAV everywhere** (`entity, attribute, value` tables) for data with a known shape - kills constraints and query plans.
- **"God table"** with 80 nullable columns serving several entity types.
- **Polymorphic FKs** (`target_type`, `target_id`) with no DB integrity - acceptable only with a documented integrity check.
- **Storing derived data** (totals, counts, ages) with no invalidation path.
- **Free-text status** leading to `'Completed'`, `'completed'`, `'done'` coexisting.
- **Missing FK indexes** discovered only when a parent delete locks a large table.
- **Unique rule enforced only in application code** - duplicates appear under concurrency.
- **Audit columns filled inconsistently** (some code paths forget `updated_by`).
- **Natural keys as PKs** that later need to change (emails, codes, names).

## Related Skills
- [migrations](../../database/migrations/SKILL.md) - ship schema changes safely.
- [query-optimization](../../database/query-optimization/SKILL.md) - index design and access paths.
- [transactions-integrity](../../database/transactions-integrity/SKILL.md) - constraints as the last line of defense.
- [system-design](../../architecture/system-design/SKILL.md) - data ownership and boundaries.
- [secure-coding-owasp](../../security-auth/secure-coding-owasp/SKILL.md) - protecting sensitive columns.
- [Definition of Done](../../_shared/definition-of-done.md)
