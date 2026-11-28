---
name: planning-estimation
description: >-
  Structures work breakdown into vertical slices, applies realistic estimation
  (t-shirt, story points, three-point), prioritizes with MoSCoW/RICE, maintains a
  risk register, and guards against scope creep. Activate when scoping projects or milestones.
---

# Planning & Estimation

## Purpose
Turn ambiguous project goals into realistic, sequenced delivery milestones with explicit risk mitigations, visible dependencies, and disciplined scope control so teams ship value predictably without last-minute surprises.

## When to Use
- Breaking down an epic, milestone, or multi-week project into actionable tasks.
- Estimating effort, sequencing dependencies, or prioritizing competing work items.
- Creating a risk register or managing incoming scope-change requests mid-cycle.

## Inputs / Prerequisites
- Clarified user stories and acceptance criteria ([Requirements & User Stories](../requirements-user-stories/SKILL.md)).
- Team capacity, target deadlines, and technical constraints ([System Design](../../architecture/system-design/SKILL.md)).

## Procedure
1. **Break work down into vertical slices, not horizontal silos.** Split tasks by thin end-to-end user value (DB + service + API + UI + tests for one flow) rather than "Week 1: all tables, Week 2: all APIs, Week 3: all UI" (which delays integration until the end).
2. **Include hidden engineering work explicitly.** Every estimate must budget time for automated tests, migrations, code review, validation gate fixes, documentation, and deployment.
3. **Estimate with ranges, not false single-day precision:**
   - Use **T-shirt sizes** (`XS/S/M/L/XL`) for early roadmapping; break anything `XL` down before starting.
   - Use **Three-Point Estimation** for uncertain work: `Expected = (Optimistic + 4*Likely + Pessimistic) / 6`.
   - Flag high-uncertainty unknowns as time-boxed **Spikes** (e.g. 4-hour prototype) before committing to delivery dates.
4. **Prioritize objectively:**
   - **MoSCoW** (`Must`, `Should`, `Could`, `Won't` for this release) to lock MVP boundaries.
   - **RICE** (`Reach * Impact * Confidence / Effort`) when ranking backlog items with competing value.
5. **Maintain a living Risk Register.** For top technical, dependency, and schedule risks, record Likelihood, Impact, Early Warning Signal, and Mitigation/Contingency plan.
6. **Guard scope continuously.** Treat mid-cycle additions as explicit trade-offs: *"Adding X pushes Y out or drops Z — which do you prefer?"* Never silently absorb scope while keeping the same deadline and quality bar.

## Checklist
- [ ] Work items are vertical slices with clear owners, dependencies, and verifiable acceptance criteria.
- [ ] Tasks exceeding 2–3 days (`L`/`XL`) are broken down or preceded by a time-boxed spike.
- [ ] Estimates explicitly account for testing, code review, migrations, and deployment verification.
- [ ] Release scope uses explicit MoSCoW or RICE prioritization (`Must` vs `Won't` clearly separated).
- [ ] Risk Register identifies top technical/schedule risks with concrete mitigations and owners.
- [ ] Any scope change mid-milestone documents the schedule or trade-off impact.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Slice work into small end-to-end deliverable increments | Schedule "3 weeks backend, then 2 weeks frontend" |
| Time-box unfamiliar integrations with a short Spike | Guess an estimate for an API nobody has tested |
| Include testing, migrations, and review inside task estimates | Estimate pure typing time as 100% of effort |
| State trade-offs clearly when new scope is requested | Silently add scope and cut tests to hit the date |
| Surface dependencies and risks early in the cycle | Hide schedule slips until the day before release |

## Examples

**Example (Work Breakdown + Risk Register — Markdown Artifact):**
```markdown
### Milestone 1: Checkout Flow (Target: 2 weeks)
| Slice | Size | Dependencies | Acceptance Check |
|---|---|---|---|
| S1: Cart & validation API + tests | M (2d) | Schema migration | Integration tests green |
| S2: Idempotent payment service + webhook | L (3d) | Payment sandbox spike | Duplicate webhook test passes |
| S3: Checkout UI (4 states + a11y) | M (2d) | S1, S2 | E2E + axe-core pass |

### Risk Register
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Payment gateway sandbox rate-limits CI | Medium | High | Record contract fixtures + run fake adapter in CI |
| Stock race condition under flash sale | High | High | Enforce row locking (`FOR UPDATE`) + concurrency test |
```

## Anti-Patterns & Red Flags
- **90% Done Syndrome:** five tasks all "90% complete" with zero merged, tested, or deployable slices.
- **Compressing Quality to Fit Dates:** treating automated tests and security reviews as optional padding.
- **Silent Scope Creep:** accepting "just one quick field" five times without updating timeline or priorities.
- **Zero-Buffer Schedules:** planning 100% of capacity assuming zero bugs, reviews, or sick days.

## Related Skills
- [Requirements & User Stories](../requirements-user-stories/SKILL.md)
- [Technical Debt](../../robustness-quality/technical-debt/SKILL.md)
- [Feature Implementation](../../development/feature-implementation/SKILL.md)
- [Communication & Reporting](../communication-reporting/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
