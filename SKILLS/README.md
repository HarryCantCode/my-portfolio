# Generic Skills Library

A reusable, **project-agnostic** library of skills for AI coding agents (and humans). It covers the everyday work of a **Developer, Software Engineer, Architect, DevOps Engineer, UI/UX Designer, and Project/Engineering Manager**.

Every skill is a folder with a `SKILL.md` file. Each file starts with YAML frontmatter (`name`, `description`) and uses the same section layout, so an agent can find it, load it, and follow it.

> [!IMPORTANT]
> Every skill ends with the shared [Definition of Done](_shared/definition-of-done.md). **Never report a task complete on assumptions.** Execute, verify, then report with evidence.

---

## How to Use

1. **Find the skill:** match your task against the *Activate When* column below.
2. **Load it:** read the skill's `SKILL.md` before starting the work.
3. **Follow the Procedure**, then tick every item in its **Checklist**.
4. **Finish with the Definition of Done**, plus the [Validation Gate](robustness-quality/validation-gate/SKILL.md) for any code change.
5. **Look up terms** in the [Glossary](_shared/glossary.md).

To make these skills auto-discoverable by an agent, copy or symlink the skill folders into your agent's skills directory (e.g. `.agents/skills/`).

## Skill Layout

```
---
name: kebab-case-name
description: >-
  What it does and when to activate it.
---
# Title
## Purpose
## When to Use
## Inputs / Prerequisites
## Procedure
## Checklist
## Do / Don't
## Examples
## Anti-Patterns & Red Flags
## Related Skills
```

---

## Skill Index

| Skill | Category | Primary Role(s) | Activate When |
|---|---|---|---|
| [system-design](architecture/system-design/SKILL.md) | Architecture | Architect, Engineer | Designing a new system/module, choosing between architectural options, or recording a decision (ADR) |
| [api-design](architecture/api-design/SKILL.md) | Architecture | Architect, Developer | Creating or changing HTTP/GraphQL endpoints, contracts, versioning, pagination, or error formats |
| [design-patterns](architecture/design-patterns/SKILL.md) | Architecture | Architect, Developer | Structuring code into layers, extracting services, applying SOLID, or reviewing fat controllers |
| [scalability-performance](architecture/scalability-performance/SKILL.md) | Architecture | Architect, Engineer, DevOps | Pages/APIs are slow, load is growing, or adding caching/queues/rate limits |
| [clean-code-standards](development/clean-code-standards/SKILL.md) | Development | Developer | Writing or refactoring any code; resolving lint issues or code smells |
| [feature-implementation](development/feature-implementation/SKILL.md) | Development | Developer, Engineer | Building a new feature or enhancement end to end |
| [debugging-root-cause](development/debugging-root-cause/SKILL.md) | Development | Developer, Engineer | A bug, failing test, crash, or unexpected behavior needs fixing |
| [code-review](development/code-review/SKILL.md) | Development | Developer, Engineer, Architect | Reviewing a PR/diff, or self-reviewing before handing work over |
| [error-handling-logging](development/error-handling-logging/SKILL.md) | Development | Developer, DevOps | Adding exception handling, logging, or user-facing error messages |
| [authentication](security-auth/authentication/SKILL.md) | Security & Auth | Engineer, Security | Building/changing login, sessions, tokens, MFA, password reset, or lockout |
| [authorization-rbac](security-auth/authorization-rbac/SKILL.md) | Security & Auth | Engineer, Architect | Adding roles/permissions, protecting endpoints, or preventing cross-user data access |
| [secure-coding-owasp](security-auth/secure-coding-owasp/SKILL.md) | Security & Auth | Developer, Engineer | Handling user input, files, queries, or external calls; running a security review |
| [secrets-config-management](security-auth/secrets-config-management/SKILL.md) | Security & Auth | DevOps, Engineer | Adding config/credentials, rotating secrets, or responding to a leaked secret |
| [testing-strategy](robustness-quality/testing-strategy/SKILL.md) | Robustness & Quality | Developer, Engineer | Writing tests, planning coverage, or fixing flaky tests |
| [validation-gate](robustness-quality/validation-gate/SKILL.md) | Robustness & Quality | Developer, Engineer | **Before reporting ANY code, migration, or config change as done** |
| [defensive-programming](robustness-quality/defensive-programming/SKILL.md) | Robustness & Quality | Developer, Engineer | Writing code that handles untrusted input, external services, retries, or concurrency |
| [technical-debt](robustness-quality/technical-debt/SKILL.md) | Robustness & Quality | Engineer, Manager, Architect | Planning refactors, logging shortcuts, or prioritizing cleanup work |
| [schema-design](database/schema-design/SKILL.md) | Database | Architect, Engineer | Designing tables, keys, relationships, indexes, or audit/soft-delete columns |
| [migrations](database/migrations/SKILL.md) | Database | Developer, DevOps | Creating, running, or rolling back schema/data migrations |
| [query-optimization](database/query-optimization/SKILL.md) | Database | Engineer | Slow queries, N+1 problems, missing indexes, or pagination of large datasets |
| [transactions-integrity](database/transactions-integrity/SKILL.md) | Database | Engineer, Architect | Multi-row/multi-table writes, stock/capacity decrements, or sequence/code generation |
| [backup-recovery](database/backup-recovery/SKILL.md) | Database | DevOps, Engineer | Creating savepoints/backups, planning RPO/RTO, or restoring data |
| [git-workflow](devops/git-workflow/SKILL.md) | DevOps | Developer, DevOps | Branching, committing, opening PRs, tagging savepoints, or reverting |
| [ci-cd-pipelines](devops/ci-cd-pipelines/SKILL.md) | DevOps | DevOps | Creating or fixing build/test/deploy pipelines |
| [containerization](devops/containerization/SKILL.md) | DevOps | DevOps, Developer | Writing Dockerfiles/compose files or running commands in containers |
| [environments-deployment](devops/environments-deployment/SKILL.md) | DevOps | DevOps, Manager | Deploying, managing environments, feature flags, or rolling back a release |
| [monitoring-observability](devops/monitoring-observability/SKILL.md) | DevOps | DevOps, Engineer | Adding logs/metrics/alerts/health checks or responding to an incident |
| [ui-ux-principles](design-ux/ui-ux-principles/SKILL.md) | Design & UX | Designer, Developer | Designing or building any screen, form, or user flow |
| [accessibility](design-ux/accessibility/SKILL.md) | Design & UX | Designer, Developer | Building UI components or auditing pages for WCAG compliance |
| [design-system](design-ux/design-system/SKILL.md) | Design & UX | Designer, Developer | Creating/using design tokens and shared components; removing one-off styles |
| [responsive-frontend](design-ux/responsive-frontend/SKILL.md) | Design & UX | Designer, Developer | Making layouts work across devices or improving frontend performance |
| [ui-ux-pro-max](design-ux/ui-ux-pro-max/SKILL.md) | Design & UX | Designer, Developer | Generating design systems, choosing styles/palettes/fonts, or querying stack/UX guidelines |
| [requirements-user-stories](management/requirements-user-stories/SKILL.md) | Management | Manager, Architect | Turning a request into stories and acceptance criteria; clarifying ambiguity |
| [planning-estimation](management/planning-estimation/SKILL.md) | Management | Manager, Engineer | Breaking down work, estimating, prioritizing, or tracking risks |
| [documentation](management/documentation/SKILL.md) | Management | Manager, Developer, Architect | Writing READMEs, ADRs, API docs, changelogs, runbooks, or walkthroughs |
| [communication-reporting](management/communication-reporting/SKILL.md) | Management | Manager, All | Reporting status, handing off work, or asking for approval before irreversible actions |

**Totals:** 36 skills across 8 categories, plus 2 shared references.

---

## Skills by Role

| Role | Start With |
|---|---|
| **Developer** | feature-implementation → clean-code-standards → testing-strategy → validation-gate → git-workflow |
| **Software Engineer** | debugging-root-cause, defensive-programming, transactions-integrity, error-handling-logging, code-review |
| **Architect** | system-design → design-patterns → api-design → schema-design → scalability-performance |
| **Security / Auth** | authentication, authorization-rbac, secure-coding-owasp, secrets-config-management |
| **DevOps** | containerization → ci-cd-pipelines → environments-deployment → monitoring-observability → backup-recovery |
| **Designer** | ui-ux-principles → design-system → accessibility → responsive-frontend → ui-ux-pro-max |
| **Manager** | requirements-user-stories → planning-estimation → technical-debt → documentation → communication-reporting |

## Typical Feature Flow

```mermaid
flowchart LR
  A[requirements-user-stories] --> B[system-design / api-design / schema-design]
  B --> C[feature-implementation]
  C --> D[testing-strategy]
  D --> E[validation-gate]
  E --> F[code-review]
  F --> G[git-workflow]
  G --> H[ci-cd-pipelines / environments-deployment]
  H --> I[monitoring-observability]
  I --> J[communication-reporting]
```

## Folder Structure

```
Generic Skills/
├── README.md
├── _shared/              definition-of-done.md, glossary.md
├── architecture/         system-design, api-design, design-patterns, scalability-performance
├── development/          clean-code-standards, feature-implementation, debugging-root-cause, code-review, error-handling-logging
├── security-auth/        authentication, authorization-rbac, secure-coding-owasp, secrets-config-management
├── robustness-quality/   testing-strategy, validation-gate, defensive-programming, technical-debt
├── database/             schema-design, migrations, query-optimization, transactions-integrity, backup-recovery
├── devops/               git-workflow, ci-cd-pipelines, containerization, environments-deployment, monitoring-observability
├── design-ux/            ui-ux-principles, accessibility, design-system, responsive-frontend, ui-ux-pro-max
└── management/           requirements-user-stories, planning-estimation, documentation, communication-reporting
```
