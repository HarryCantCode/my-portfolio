---
name: communication-reporting
description: >-
  Guides clear engineering status updates, task handoffs, evidence-based completion
  reports, early blocker escalation, and explicit confirmation prompts before
  irreversible actions. Activate when reporting progress, handing off, or asking approval.
---

# Communication & Reporting

## Purpose
Keep teammates, stakeholders, and users aligned through concise, honest, evidence-backed updates — surfacing blockers early, stating exact verification scope, and never executing irreversible actions without explicit approval.

## When to Use
- Reporting completed work or summarizing a finished milestone/PR.
- Handing off work-in-progress to another engineer or agent.
- Escalating blockers, missing requirements, or conflicting assumptions.
- Before taking an irreversible or externally visible action (git commit/push, production deploy, destructive data edit).

## Inputs / Prerequisites
- Actual commands executed, exact outputs/test counts, and current git/environment state.
- Any unresolved risks, assumptions, or pending decisions.

## Procedure
1. **Lead with the outcome, not the journey.** State in 1–2 sentences what changed and whether checks are green, blocked, or partial.
2. **Report strictly observed facts and verification scope.** Cite exact file paths, commands run, and observed pass/fail counts. If a test suite was filtered, mocked, or not run, state that limitation explicitly — never extrapolate.
3. **Ask for explicit confirmation before high-impact or irreversible actions:**
   - Git commits and pushes (present change summary + proposed Conventional Commit message).
   - Production deployments or destructive database operations (`DROP`, bulk `DELETE`, data restores).
   - Ambiguous product/security choices where guessing could violate intent.
4. **Escalate blockers early with options.** When stuck or blocked on missing info/credentials/failing checks, state: (a) what you tried, (b) the exact error/gap, and (c) 2–3 concrete options with a recommendation.
5. **Write structured handoffs when pausing or transferring ownership:**
   - Current state (what is done and verified).
   - Unfinished items and exact next steps.
   - Files touched and any temporary state (stashes, running containers, test seeds).
6. **Tailor depth to the audience:** executive/stakeholder updates focus on impact, timeline, and risks; engineering handoffs focus on files, commands, invariants, and open edge cases.

## Checklist
- [ ] Completion reports lead with a clear outcome and cite exact files changed.
- [ ] Every test/command result reported was actually executed after the final edit, with exact scope stated.
- [ ] Unchecked areas, mocked runs, or known limitations are explicitly disclosed.
- [ ] Explicit confirmation was requested before committing/pushing, deploying to prod, or running destructive actions.
- [ ] Escalations include root blocker, evidence, and concrete proposed options.
- [ ] Handoff notes allow another engineer/agent to resume without re-investigating from scratch.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| State exact test scope (`8/8 in OrderTest.php passed`) | Say "all tests pass" after running one unit test file |
| Ask before committing, pushing, or running destructive SQL | Commit/push silently or drop data on assumptions |
| Escalate blockers early with 2–3 concrete options | Spin silently for hours or say "I'm stuck" with no context |
| Disclose skipped checks or environment blocks honestly | Invent or extrapolate unprinted metrics/timings |
| Tailor stakeholder updates to value, risks, and dates | Dump 200 lines of raw stack traces on non-technical stakeholders |

## Examples

**Example (Engineering Completion Report):**
```markdown
Implemented row-locked inventory allocation and idempotency checks.
- Changed: `src/services/allocation.ts`, `src/routes/allocations.ts`, `tests/allocation.test.ts`
- Verified:
  - `npx prisma migrate status` -> 0 pending migrations
  - `npm test -- tests/allocation.test.ts` -> 11 passed, 0 failed (full suite not run)
  - `npm run lint` -> 0 errors
- Next: Confirm if you want me to commit with `feat(inventory): add row locking on allocation`.
```

**Example (Stakeholder Status Update + Blocker Escalation):**
```markdown
Status: On track for Friday staging release (Yellow on payment webhooks).
- Done: Order creation, authorization policies, and concurrency tests are merged to staging.
- Blocker: Sandbox webhook signing secret is missing from staging secrets; E2E webhook verification is paused.
- Options: (1) Ops provisions the staging secret today (recommended), or (2) defer webhook E2E to Monday.
```

## Anti-Patterns & Red Flags
- **Vague Confidence ("Everything works!"):** zero commands, zero counts, zero scope.
- **Silent Assumptions:** guessing business rules or security behavior instead of asking.
- **Late Surprises:** waiting until a demo/deadline to mention a 3-day blocker.
- **Premature External Actions:** pushing commits, opening external PRs, or emailing users without approval.

## Related Skills
- [Validation Gate](../../robustness-quality/validation-gate/SKILL.md)
- [Documentation](../documentation/SKILL.md)
- [Git Workflow](../../devops/git-workflow/SKILL.md)
- [Requirements & User Stories](../requirements-user-stories/SKILL.md)
- [Planning & Estimation](../planning-estimation/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
