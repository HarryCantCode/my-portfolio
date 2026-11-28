---
name: backup-recovery
description: >-
  Defines backup strategies, RPO/RTO targets, paired code+database savepoint
  checkpoints, restore verification drills, and secure backup storage. Activate when
  setting up backups, creating pre-risk savepoints, or executing disaster recovery.
---

# Backup & Recovery

## Purpose
Ensure data loss and downtime stay within defined Recovery Point Objective (RPO) and Recovery Time Objective (RTO) bounds, and that every backup or pre-deployment checkpoint is actually restorable under pressure.

## When to Use
- Designing production backup schedules and retention policies.
- Creating a paired code + database savepoint before risky migrations, releases, or bulk data edits.
- Restoring a database to a checkpoint or recovering from data corruption/outage.
- Running periodic restore drills to verify backup integrity.

## Inputs / Prerequisites
- Business RPO (max acceptable data loss window) and RTO (max acceptable recovery time).
- Database engine (`mysqldump`/`mydumper`, `pg_dump`/`pg_basebackup`, managed snapshots) and encrypted off-site storage.

## Procedure
1. **Define RPO and RTO explicitly.** Match tooling to targets: daily logical dumps (`RPO <= 24h`) plus continuous WAL/binlog archiving (`RPO <= minutes` for point-in-time recovery).
2. **Automate encrypted, off-site backups.** Store backups outside the primary database host/region, encrypted at rest, with immutable retention policies (so ransomware or human error cannot delete both live DB and backups).
3. **Use the Paired Savepoint Pattern before risky operations:**
   - Tag the exact known-good git commit (`git tag savepoint-<name>`).
   - Take a consistent, single-transaction database dump (`--single-transaction` / `pg_dump -Fc`) stored outside the webroot/git working tree (never commit dumps with real user data to Git).
   - Document the exact 3-step restore command sequence (reset git/release, restore DB dump, clear application caches).
4. **Verify backup integrity automatically.** Check non-zero size, valid checksum, and archive readability after every scheduled backup.
5. **Run scheduled restore drills into an isolated staging/test container.** An untested backup is only a wish. Measure actual restore duration against RTO and run smoke queries/tests on the restored data.
6. **Protect backup credentials and PII.** Restrict who can read production dumps; sanitize or mask PII before loading dumps into local/dev environments.
7. **After any restore, clear/warm application caches** and verify service health before reopening traffic.

## Checklist
- [ ] RPO and RTO targets are documented for every production datastore.
- [ ] Automated backups run on schedule, are encrypted at rest, and replicate off-site/off-host.
- [ ] Pre-migration or risky release checkpoints pair a git tag/release ID with a consistent DB backup.
- [ ] Restore procedure is written as exact copy-pasteable commands (including post-restore cache clear).
- [ ] A real restore drill into an isolated environment passed within RTO and verified data consistency.
- [ ] No production dumps or backup credentials are committed to source control.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Run `--single-transaction` / consistent snapshot dumps | Copy live raw DB files while the engine is writing |
| Test restores regularly into a disposable container | Assume backups work without ever restoring one |
| Pair git savepoint tags with consistent DB backups | Revert code without checking if schema migrations also moved |
| Encrypt backups and keep them off-host / immutable | Store the only backup on the same disk as the database |
| Anonymize PII before loading prod dumps into dev | Hand raw production customer dumps to developer laptops |

## Examples

**Example (PostgreSQL / Docker) — Paired savepoint & restore drill:**
```bash
# 1. Create paired savepoint before risky migration
git tag -a "savepoint-pre-billing-v2" -m "Known-good state before billing v2 migration"
docker exec db-container pg_dump -U app_user -Fc app_db > /secure-backups/savepoint-pre-billing-v2.dump

# 2. Verified restore drill into isolated container + cache clear
docker exec -i db-test pg_restore -U app_user -d app_db --clean --if-exists < /secure-backups/savepoint-pre-billing-v2.dump
docker exec app-test php artisan optimize:clear
```

**Example (MySQL / Docker) — Consistent logical dump & restore:**
```bash
# Dump with single-transaction consistency (no long table locks on InnoDB)
docker exec mysql-container mysqldump -u "$DB_USER" -p"$DB_PASS" --single-transaction --routines --triggers app_db \
  | gzip > /secure-backups/app_db_$(date +%Y%m%d_%H%M%S).sql.gz

# Restore & verify row counts
gunzip -c /secure-backups/backup.sql.gz | docker exec -i mysql-test mysql -u "$DB_USER" -p"$DB_PASS" app_db
```

## Anti-Patterns & Red Flags
- **Untested Backups:** realizing during a real outage that dumps were empty, corrupted, or missing foreign-key order.
- **Committing SQL Dumps with Secrets/PII to Git:** leaks user emails, hashes, and tokens into repo history permanently.
- **Reverting Code Without Reverting Schema:** rolling back git past a destructive migration leaves the app crashing on missing/renamed columns.
- **Single-Host Backups:** storing `/var/backups` on the same EBS volume or server that died.

## Related Skills
- [Migrations](../migrations/SKILL.md)
- [Git Workflow](../../devops/git-workflow/SKILL.md)
- [Environments & Deployment](../../devops/environments-deployment/SKILL.md)
- [Secrets & Config Management](../../security-auth/secrets-config-management/SKILL.md)
- [Monitoring & Observability](../../devops/monitoring-observability/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
