# Database Naming Conventions (Default)

Use the project's own convention if one exists. Otherwise apply these defaults consistently.

| Object | Convention | Example |
|---|---|---|
| Table | plural, `snake_case` | `invoices`, `order_items` |
| Junction table | both entities, alphabetical or by ownership | `product_tag`, `role_user` |
| Primary key | `id` | `id` |
| Foreign key column | `<singular_referenced_table>_id` | `account_id`, `created_by` (FK to users) |
| Boolean column | `is_` / `has_` prefix | `is_active`, `has_attachment` |
| Timestamp column | `<verb>_at` (past tense) | `created_at`, `approved_at`, `deleted_at` |
| Date column | `<noun>_date` / `<noun>_on` | `due_date`, `starts_on` |
| Actor column | `<verb>_by` | `created_by`, `approved_by` |
| Money column | noun + implied currency column | `total`, `currency` |
| Index | `idx_<table>_<cols>` | `idx_invoices_account_id_status` |
| Unique index | `uq_<table>_<cols>` | `uq_invoices_account_id_number` |
| Foreign key constraint | `fk_<table>_<col>` | `fk_invoices_account_id` |
| Check constraint | `ck_<table>_<rule>` | `ck_invoices_total_nonneg` |

## Rules
- Do not use reserved words as identifiers (`order`, `user`, `group`, `key`).
- Do not abbreviate inconsistently (`qty` in one table, `quantity` in another).
- Name constraints explicitly so error messages and migrations are stable across environments.
- Keep identifiers under engine limits (PostgreSQL 63 bytes, MySQL 64 characters).
- Enum/status values: lowercase `snake_case` strings (`in_progress`), never display labels.
