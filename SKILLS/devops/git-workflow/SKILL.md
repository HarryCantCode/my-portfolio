---
name: git-workflow
description: >-
  Standardizes branching, conventional commits, pull requests, explicit user
  confirmation before committing or pushing, savepoint tags, and safe revert procedures.
  Activate whenever committing, pushing, branching, tagging, or reverting changes.
---

# Git Workflow

## Purpose
Keep repository history clean, auditable, and safely reversible while preventing unapproved commits, leaked secrets, or destructive history rewrites on shared branches.

## When to Use
- Creating branches, staging changes, committing, or pushing to remote repositories.
- Opening or merging pull requests.
- Creating paired savepoint tags before risky changes or executing a safe rollback/revert.

## Inputs / Prerequisites
- Passing [Validation Gate](../../robustness-quality/validation-gate/SKILL.md) checks for all code changes.
- Clean `.gitignore` excluding secrets, build artifacts, dependencies, and local logs.

## Procedure
1. **Work on focused short-lived branches.** Branch from updated `main` using clear prefixes: `feat/<topic>`, `fix/<issue>`, `chore/<task>`, `docs/<topic>`. Never develop directly on `main` when a team or CI workflow exists.
2. **Review `git status` and `git diff` before staging.** Verify zero unintended edits, zero `.env`/secret files, zero local dumps, and zero debug statements.
3. **Never commit or push silently without explicit user confirmation (for AI agents).** Before committing:
   - Summarize the validated changes concisely.
   - Propose a descriptive Conventional Commit message (`feat(auth): enforce progressive lockout timers`).
   - Wait for explicit user approval, then stage specific files (avoid blind `git add -A` when untracked temp files exist), commit, and push only when requested.
4. **Follow Conventional Commits:** `<type>(<scope>): <imperative summary>` (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `perf`, `ci`). Keep subject <= 72 chars; use body for *why* and breaking changes.
5. **Use safe revert vs reset deliberately:**
   - On **shared/pushed branches**, always use `git revert <sha>` (adds an inverse commit without rewriting shared history).
   - Reserve `git reset --hard <savepoint-tag>` + `git clean -fd` strictly for explicit local/checkpoint rollback requests, paired with database restore + cache clear when schema/data changed.
6. **Keep PRs small and self-contained** (~200–400 lines changed), linked to a ticket/requirement and test evidence.

## Checklist
- [ ] `git status` and `git diff` reviewed; zero secrets, `.env` files, build artifacts, or stray debug code staged.
- [ ] Validation checks passed before proposing a commit.
- [ ] User explicitly approved the summary and proposed commit message before committing/pushing.
- [ ] Commit message follows Conventional Commits (`type(scope): summary`).
- [ ] Shared branch rollbacks use `git revert` rather than force-pushing rewritten history.
- [ ] Savepoint tags paired with database dumps exist before risky migrations or sweeps.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Ask user confirmation with summary + commit message first | Commit and push silently on your own initiative |
| Stage explicit paths (`git add src/ file.test.ts`) | Run `git add -A` blindly when temp/backup files sit in tree |
| Use `git revert` on pushed/shared branches | Run `git push --force` on `main` or shared branches |
| Write `feat(orders): prevent negative stock race` | Write vague messages like `wip`, `fixes`, or `update` |
| Pair code savepoint tags with DB backup + cache clear | Hard-reset code without checking if migrations ran |

## Examples

**Example (Agent Confirmation Prompt Before Commit & Push):**
```markdown
Validation passed (18 tests passed, linter clean). Ready to commit?
- Files: `app/Services/OrderService.php`, `tests/Feature/OrderConcurrencyTest.php`
- Proposed commit: `fix(orders): lock inventory row inside transaction during allocation`
- Target branch: `fix/inventory-race` -> push to `origin` upon confirmation.
```

**Example (Git CLI — Savepoint creation vs safe revert on shared branch):**
```bash
# Create an annotated savepoint tag before risky refactoring
git tag -a "savepoint-pre-refactor" -m "Known-good baseline before billing refactor"

# Safe rollback on a pushed branch (preserves history)
git revert --no-edit <bad-commit-sha> && git push origin main
```

**Example (`.gitignore` essentials across Node/PHP/Python):**
```gitignore
.env
.env.*
!.env.example
*.log
*.sql
*.dump
node_modules/
vendor/
__pycache__/
dist/
```

## Anti-Patterns & Red Flags
- **Silent Auto-Commits/Pushes:** committing unreviewed or unapproved work to remote branches.
- **Force-Pushing `main`:** destroys teammate commits and CI audit trails.
- **Mega-Commits Mixing 5 Features + Formatting:** impossible to code-review or cleanly `git revert`.
- **Committing `.env`, `node_modules/`, or SQL Dumps:** bloats repo and leaks credentials.

## Related Skills
- [Backup & Recovery](../../database/backup-recovery/SKILL.md)
- [CI/CD Pipelines](../ci-cd-pipelines/SKILL.md)
- [Code Review](../../development/code-review/SKILL.md)
- [Secrets & Config Management](../../security-auth/secrets-config-management/SKILL.md)
- [Communication & Reporting](../../management/communication-reporting/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
