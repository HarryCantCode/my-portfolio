---
name: documentation
description: >-
  Maintains clear, up-to-date repository documentation including READMEs, ADRs, API
  contracts, Keep-a-Changelog entries, operational runbooks, and verification
  walkthroughs. Activate when adding features, changing ops, or closing milestones.
---

# Documentation & Knowledge Capture

## Purpose
Keep critical system knowledge — how to run, verify, operate, and why decisions were made — right next to the code in version control, written concisely so it stays accurate instead of rotting in disconnected slides.

## When to Use
- Onboarding a project or changing setup, environment variables, or build/test commands (`README.md`).
- Making an architectural decision (ADR), adding/changing API contracts, or shipping a release (`CHANGELOG.md`).
- Creating an operational runbook or writing a final verification walkthrough after completing a task.

## Inputs / Prerequisites
- Verified code/architecture changes, exact CLI commands run, and observed outputs.
- Existing documentation conventions in the repo.

## Procedure
1. **Follow Docs-as-Code.** Store READMEs, ADRs, runbooks, and API specs inside the Git repository and update them in the *same PR* as the code change.
2. **Keep the root `README.md` crisp and actionable:**
   - What the project does (2–3 sentences).
   - Prerequisites & exact 5-minute local setup commands.
   - How to run tests, linters, migrations, and dev server.
   - Environment variable overview (pointing to `.env.example`) and links to deeper docs.
3. **Record architectural choices in ADRs** (`docs/adr/0001-choice.md`): Context, Decision, Alternatives Considered, Consequences. Never rewrite history on accepted ADRs; add a superseding ADR if reversed.
4. **Keep API contracts accurate** using OpenAPI/Swagger or GraphQL SDL checked into the repo, with real request/error examples matching automated tests.
5. **Maintain `CHANGELOG.md` using Keep a Changelog** (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`) grouped by version and ISO date.
6. **Write operational runbooks for alerts and recovery:** exact symptoms, diagnostic queries/commands, mitigation steps, and verification checks.
7. **Write factual verification walkthroughs on task completion:** summarize changed files, exact commands executed, exact pass/fail counts observed, and any unverified areas or limitations. Never state unrun commands as verified.

## Checklist
- [ ] `README.md` setup, env var, migration, and test instructions reflect current commands accurately.
- [ ] Significant architecture decisions are captured in numbered ADRs.
- [ ] API additions or contract changes are reflected in the API specification.
- [ ] User-visible or breaking release changes are recorded in `CHANGELOG.md`.
- [ ] Walkthroughs/handoffs cite only verified file paths, symbol names, commands actually run, and observed outputs.
- [ ] Documentation contains zero real passwords, tokens, or internal production secrets.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Update docs in the same PR as the code change | Defer documentation to "after launch" |
| Write exact copy-pasteable setup & test commands | Write vague prose like "configure your database as usual" |
| Record verified test commands and exact observed results | Claim tests passed from memory without running them |
| Link to source files and specs rather than duplicating them | Copy whole config files into docs where they go stale fast |
| Explain *why* a workaround or constraint exists | Write long essays repeating what the code already shows |

## Examples

**Example (`CHANGELOG.md` — Keep a Changelog format):**
```markdown
## [1.4.0] - 2026-11-28
### Added
- Idempotency-Key support on `POST /api/v1/orders` to prevent duplicate charges on retries.
### Fixed
- Prevented negative inventory allocation under concurrent requests using row locking.
### Security
- Replaced destructive login lockouts with progressive 5m/30m time-based rate limits.
```

**Example (Verification Walkthrough Block):**
```markdown
## Verification Evidence
- Migration sync: `docker compose exec app php artisan migrate:status` -> all 14 migrations `Ran`.
- Feature tests: `docker compose exec app ./vendor/bin/pest tests/Feature/OrderConcurrencyTest.php` -> 8 passed (0 failed).
- Formatter: `docker compose exec app ./vendor/bin/pint --test` -> PASS.
```

## Anti-Patterns & Red Flags
- **Docs Drift:** README setup instructions fail for every new contributor because commands changed six months ago.
- **Fabricated / Extrapolated Test Reports:** reporting "all tests pass" after running only one filtered unit test.
- **Secrets in Examples:** pasting real staging tokens or database passwords into README snippets.
- **Wiki Graveyards:** critical operational runbooks buried in private chat threads or unmaintained external docs.

## Related Skills
- [System Design](../../architecture/system-design/SKILL.md)
- [API Design](../../architecture/api-design/SKILL.md)
- [Communication & Reporting](../communication-reporting/SKILL.md)
- [Validation Gate](../../robustness-quality/validation-gate/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
