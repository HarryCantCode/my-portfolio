# Table Design Review: `<table_name>`

Fill in before merging a migration that creates or significantly changes a table.

## 1. Purpose
- What real-world thing does one row represent?
- Owning module/service:

## 2. Columns
| Column | Type | Null? | Default | Constraint / FK | Why this type |
|---|---|---|---|---|---|
| id | bigint identity | no | - | PK | surrogate key |
| | | | | | |

## 3. Keys & Constraints
- Primary key:
- Foreign keys and `ON DELETE` rule for each:
- Business uniqueness rules (UNIQUE):
- CHECK constraints / enums:

## 4. Access Patterns
| Query (plain words) | Frequency | Filter cols | Sort cols | Supporting index |
|---|---|---|---|---|
| | | | | |

## 5. Lifecycle
- Delete policy: soft / hard (why):
- Audit columns present: created_at / updated_at / created_by / updated_by
- Expected row count in 1 year:
- Retention / archival rule:

## 6. Sensitive Data
- Columns with PII/secrets and how they are protected (hash / encrypt / omit):

## 7. Denormalization (if any)
- What is duplicated, why, and what keeps it consistent (ADR link):

## 8. Sign-off
- [ ] Migration executed locally and status shows nothing pending
- [ ] Model/entity matches schema
- [ ] Reviewer:
