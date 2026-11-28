---
name: ci-cd-pipelines
description: >-
  Designs fast, deterministic CI/CD pipelines with ordered lint, static analysis,
  test, security scan, build, and deployment stages, caching, and required branch
  checks. Activate when creating or debugging CI/CD workflows.
---

# CI/CD Pipelines

## Purpose
Automate quality, security, and release verification on every commit and pull request so broken code, failing migrations, or vulnerable dependencies can never reach main or production.

## When to Use
- Setting up a new repository's CI/CD pipeline (GitHub Actions, GitLab CI, etc.).
- Adding new test suites, linters, security scanners, or build artifacts to CI.
- Diagnosing slow, flaky, or non-deterministic pipeline runs.

## Inputs / Prerequisites
- Language/runtime versions, package lockfiles, and test/lint commands.
- Target deployment environment and required secrets configured in CI secret store.

## Procedure
1. **Order pipeline stages from fastest/cheapest to slowest/riskiest:**
   ```
   [Lint & Format] -> [Static Analysis] -> [Unit & Integration Tests + Migrations] -> [Security Scan] -> [Build Artifact] -> [Deploy]
   ```
   Fail fast in stages 1–2 so developers get feedback in < 2 minutes.
2. **Make pipelines deterministic.** Pin runtime versions, install strictly from lockfiles (`npm ci`, `composer install --no-interaction`, `pip install --require-hashes` / `uv sync --frozen`), and pin action/image versions.
3. **Spin up real service containers in CI tests** (Postgres/MySQL/Redis) when testing database migrations, row locking, and queries — avoid testing MySQL/Postgres features solely on SQLite if behaviors differ.
4. **Cache dependencies and build layers safely** keyed on lockfile hashes (`hashFiles('**/package-lock.json')`).
5. **Include security checks in every PR:** secret scanning (`gitleaks`), dependency audit (`npm audit` / `composer audit`), and container image scan where applicable.
6. **Build once, promote across environments.** Produce an immutable versioned artifact/container image (`sha-<git_sha>`) and deploy that exact artifact from staging to production rather than rebuilding per environment.
7. **Require green status checks on protected branches** and gate production deploys with environment approvals or manual confirmation where required.

## Checklist
- [ ] Pipeline runs lint, static analysis, tests (against real service containers if DB-backed), and security scans on every PR.
- [ ] Dependencies install deterministically from committed lockfiles.
- [ ] Dependency caching is keyed on lockfile checksums.
- [ ] Runtime, base image, and CI plugin versions are pinned.
- [ ] Secrets are injected exclusively from CI encrypted secret stores (never echoed in logs).
- [ ] Build produces a single immutable artifact promoted from staging to production.
- [ ] Protected branches require passing CI checks before merge.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Install via `npm ci` / `composer install --no-dev` from lockfiles | Run unpinned `npm install` or `latest` tags in CI |
| Run migrations + tests against the real DB engine in CI | Test complex SQL/locking only against an in-memory mock |
| Build one immutable image tagged with Git SHA | Rebuild different code/artifacts separately for staging & prod |
| Fail the build on critical CVEs or leaked secrets | Mark security jobs `allow_failure: true` indefinitely |
| Keep CI steps usable locally via Makefile / npm scripts | Lock build logic inside proprietary CI YAML scripts |

## Examples

**Example (GitHub Actions — Node.js + Postgres CI):**
```yaml
name: CI
on: [pull_request, push]
jobs:
  verify:
    runs-on: ubuntu-24.04
    services:
      postgres:
        image: postgres:16-alpine
        env: { POSTGRES_USER: app, POSTGRES_PASSWORD: secret, POSTGRES_DB: app_test }
        options: >-
          --health-cmd="pg_isready -U app" --health-interval=5s --health-retries=5
        ports: ["5432:5432"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "22", cache: "npm" }
      - run: npm ci
      - run: npm run lint && npm run typecheck
      - run: npx prisma migrate deploy && npm test
        env: { DATABASE_URL: "postgresql://app:secret@localhost:5432/app_test" }
```

**Example (GitLab CI — Laravel/PHP stages):**
```yaml
stages: [lint, test, security]
lint:
  stage: lint
  image: php:8.3-cli
  script:
    - composer install --no-interaction --prefer-dist
    - ./vendor/bin/pint --test

test:
  stage: test
  image: php:8.3-cli
  services: [mysql:8.0]
  script:
    - php artisan migrate --force
    - ./vendor/bin/pest

audit:
  stage: security
  image: php:8.3-cli
  script:
    - composer audit
```

## Anti-Patterns & Red Flags
- **`continue-on-error: true` on Failing Tests:** turning CI green while bugs ship.
- **Unpinned `@main` / `:latest` Dependencies:** random external updates breaking builds overnight.
- **Long 40-Minute Serial Pipelines:** developers stop running or trusting checks.
- **Deploy-Time Compilation on Prod Servers:** SSHing in to run `git pull && npm install` instead of deploying tested artifacts.

## Related Skills
- [Git Workflow](../git-workflow/SKILL.md)
- [Containerization](../containerization/SKILL.md)
- [Environments & Deployment](../environments-deployment/SKILL.md)
- [Validation Gate](../../robustness-quality/validation-gate/SKILL.md)
- [Secrets & Config Management](../../security-auth/secrets-config-management/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
