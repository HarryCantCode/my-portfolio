---
name: environments-deployment
description: >-
  Governs dev/staging/production parity, environment configuration, safe deployment
  strategies (rolling, blue-green, canary), feature flags, CLI-only migrations, cache
  rebuilds, and fast rollbacks. Activate when planning or executing deployments.
---

# Environments & Deployment

## Purpose
Ensure deployments are repeatable, reversible, and consistent across local, staging, and production environments without downtime, manual server edits, or stale-cache surprises.

## When to Use
- Configuring dev, staging, and production environments.
- Designing a release checklist, rollout strategy, or feature flag toggle.
- Running database migrations during deployment or executing a rollback.

## Inputs / Prerequisites
- Tested immutable build artifact from [CI/CD Pipelines](../ci-cd-pipelines/SKILL.md).
- Migration backward-compatibility check ([Migrations](../../database/migrations/SKILL.md)) and pre-deploy backup/savepoint ([Backup & Recovery](../../database/backup-recovery/SKILL.md)).

## Procedure
1. **Maintain dev/staging/prod parity.** Use the same database engine, major runtime versions, queue driver semantics, and TLS/reverse-proxy behavior across staging and production. Never test only on a different engine locally and deploy blindly.
2. **Externalize all environment differences via configuration.** Same build artifact everywhere; only environment variables and secrets differ (`APP_ENV`, `DATABASE_URL`, `LOG_LEVEL`).
3. **Choose a zero-downtime deployment strategy:**
   - **Rolling:** replace instances gradually once readiness probes pass.
   - **Blue-Green:** warm new version alongside old, smoke test, switch load balancer, keep old warm for instant rollback.
   - **Canary:** route 5–10% of traffic to new version, watch error/latency SLIs, then ramp to 100%.
4. **Decouple deploy from release with Feature Flags** for large or risky changes. Deploy dark code behind a flag, verify in prod for internal/beta users, then toggle on — enabling instant kill-switch without redeploying.
5. **Run migrations strictly via CLI/release hook — NEVER via HTTP routes.** Execute `migrate --force` as a one-off release step *before* routing traffic to new containers (using backward-compatible Expand-Migrate-Contract schema changes).
6. **Rebuild/clear framework caches after deploy** (`config:cache`, `route:cache`, `view:cache`, `optimize:clear`, CDN invalidation) so old cached routes/configs never conflict with new code.
7. **Keep a tested 1-step rollback plan.** Know exact rollback commands (switch target group / redeploy previous SHA tag / disable feature flag) and confirm whether a schema rollback or restore is required.

## Checklist
- [ ] Dev, staging, and prod run matching DB engines and major runtime versions.
- [ ] All environment-specific settings live in env vars/secret managers (zero hardcoded prod hosts/flags).
- [ ] Migrations run exclusively via CLI/deploy job, never via unauthenticated or authenticated HTTP endpoints.
- [ ] Schema changes are backward-compatible with running old instances during rollout.
- [ ] Pre-deploy backup/savepoint is confirmed before destructive or complex migrations.
- [ ] Post-deploy steps rebuild/clear application caches and verify `/health` and `/ready` endpoints.
- [ ] Rollback procedure is documented and verified before cutting over production traffic.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Deploy the exact tested artifact across staging -> prod | SSH onto prod servers to run `git pull` or edit files live |
| Run migrations via one-off deploy job / CLI | Create `/run-migrations` HTTP routes |
| Use Expand-Migrate-Contract for breaking DB changes | Drop columns still queried by running containers |
| Clear/warm config, route, and view caches on deploy | Leave stale compiled routes/config cached across releases |
| Gate risky features behind kill-switch feature flags | Deploy big-bang features with no fast way to disable |

## Examples

**Example (Deploy Release Sequence — Laravel/PHP vs Node.js):**
```bash
# Laravel zero-downtime release step
php artisan migrate --force --no-interaction
php artisan optimize:clear
php artisan config:cache && php artisan route:cache && php artisan view:cache
php artisan queue:restart
```
```bash
# Node.js release step + readiness verification
npx prisma migrate deploy
# Swap container / traffic only after /ready returns 200 OK
curl -fsS https://staging.example.com/ready
```

**Example (Feature Flag Kill-Switch Pattern):**
```ts
if (featureFlags.isEnabled('new_billing_engine', { tenantId: order.tenantId })) {
  return newBillingService.calculate(order);
}
return legacyBillingService.calculate(order);
```

## Anti-Patterns & Red Flags
- **Manual "ClickOps" Production Changes:** editing server configs or DB rows by hand without automation/tracking.
- **`APP_DEBUG=true` in Staging/Prod:** leaks stack traces, env vars, and query bindings to callers.
- **Forever Feature Flags:** accumulating dozens of dead flags after rollout (remove flags once 100% stable).
- **Skipping Staging Verification:** deploying untested migrations straight to production.

## Related Skills
- [CI/CD Pipelines](../ci-cd-pipelines/SKILL.md)
- [Containerization](../containerization/SKILL.md)
- [Migrations](../../database/migrations/SKILL.md)
- [Backup & Recovery](../../database/backup-recovery/SKILL.md)
- [Monitoring & Observability](../monitoring-observability/SKILL.md)
- [Secrets & Config Management](../../security-auth/secrets-config-management/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
