---
name: system-design
description: >-
  Turns requirements into a justified architecture: components, boundaries, data flow,
  quality-attribute targets, trade-off analysis, C4-style diagrams, and Architecture
  Decision Records (ADRs). Activate before building a new system or module, when
  restructuring boundaries, or whenever a decision will be expensive to reverse.
---

# System Design

## Purpose
Produce the smallest architecture that satisfies the real requirements and quality
attributes, with every significant decision written down, compared against alternatives,
and reversible where possible. Design for the scale you have plus one order of magnitude,
not for imagined scale.

## When to Use
- Starting a new system, service, or major module.
- A change crosses module boundaries, adds a datastore, queue, or external integration.
- Someone proposes microservices, a new framework, a new database, or a rewrite.
- A non-functional requirement (latency, availability, compliance, offline use) changes.
- Reviewing an existing system that "grew" without recorded decisions.

## Inputs / Prerequisites
- Functional requirements or user stories with acceptance criteria.
- Constraints: team size and skills, budget, hosting (cloud, on-prem, LAN), deadlines, regulations.
- Expected load: users, concurrent users, requests/sec, data volume and growth, peak patterns.
- Existing systems that must be integrated or replaced.
- Templates: [ADR](templates/adr-template.md), [Design doc](templates/design-doc-template.md).

## Procedure
1. **Restate the problem.** Write a one-paragraph problem statement and list explicit
   non-goals. If you cannot state the non-goals, the scope is not yet understood.
2. **Quantify the load.** Estimate users, peak RPS, read/write ratio, data size at 1 and
   3 years. Do back-of-envelope math (e.g. 50 users x 20 req/min = ~17 RPS peak).
3. **Define quality attributes as scenarios**, not adjectives. Format:
   `source -> stimulus -> artifact -> response -> measure` (e.g. "a user lists 10k
   records -> p95 < 300 ms"). Rank them; you cannot maximize all of them.
4. **Identify the domain modules.** Group capabilities by business cohesion (things that
   change together), not by technical layer. Each module owns its data and rules.
5. **Choose the deployment shape.** Default to a modular monolith. Split into separate
   services only when a documented driver exists: independent scaling, independent
   release cadence owned by different teams, different runtime/compliance needs, or
   fault isolation that a monolith cannot provide.
6. **Draw C4 diagrams.** Level 1 (Context: system, users, external systems) and Level 2
   (Containers: apps, databases, queues, caches). Add Level 3 (Components) only for
   complex containers. Keep diagrams in the repo as text (ASCII/Mermaid).
7. **Define data ownership and flow.** For each entity: owning module, source of truth,
   consistency need (strong vs eventual), retention, sensitivity class.
8. **Define integration contracts.** Sync (HTTP/RPC) vs async (queue/event) per
   interaction; document timeouts, retries, idempotency, and failure behavior.
9. **Analyze trade-offs.** For each significant decision, compare at least two options
   against the ranked quality attributes in a matrix. Include "do nothing / simplest".
10. **Design for failure.** For every external dependency, answer: what happens when it is
    slow, down, or returns garbage? Specify timeout, retry with backoff, circuit breaker,
    fallback, or user-visible degradation.
11. **Address cross-cutting concerns:** authentication, authorization, audit logging,
    observability, configuration/secrets, backups (RPO/RTO), and deployment/rollback.
12. **Record decisions as ADRs** using the [ADR template](templates/adr-template.md). One
    decision per ADR, numbered, immutable once accepted (supersede, never edit history).
13. **Validate the design** by walking 2-3 critical user journeys through the diagrams
    end to end, and by checking every ranked quality scenario has a mechanism.
14. **Add fitness functions**: automated checks that keep the architecture honest
    (layer dependency tests, performance budgets in CI, schema lint).
15. **Review and iterate.** Get at least one other reviewer; revise until open questions
    are either answered or explicitly tracked with an owner.

## Checklist
- [ ] Problem statement and explicit non-goals are written.
- [ ] Load estimates exist with numbers (users, peak RPS, data volume at 1 and 3 years).
- [ ] Top 3-5 quality attributes are ranked and each has a measurable scenario.
- [ ] C4 Level 1 and Level 2 diagrams exist as text in the repository.
- [ ] Every entity has exactly one owning module / source of truth.
- [ ] Every external dependency has a timeout and a documented failure behavior.
- [ ] Each significant decision has an ADR with at least two options considered.
- [ ] Deployment shape (monolith vs services) is justified by a named driver.
- [ ] Security, observability, backup (RPO/RTO), and rollback are addressed.
- [ ] At least one automated fitness function enforces a structural rule.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Start with a modular monolith with strict internal boundaries | Start with microservices "to be future-proof" |
| Express quality attributes as measurable scenarios | Write "the system must be fast, secure, scalable" |
| Compare options in a trade-off matrix, including the simplest | Present a single option as the only possibility |
| Keep diagrams as text next to the code | Keep the only diagram in someone's slide deck |
| Write an ADR when a decision is costly to reverse | Rely on chat history to explain why |
| Give each module ownership of its own tables | Let every module read/write every table |
| Define timeouts and fallbacks for every remote call | Assume the network and third parties are reliable |
| Prefer boring, well-understood technology | Adopt a new datastore for one feature |

## Examples

**Quality attribute scenarios (artifact):**
```
| # | Attribute     | Scenario                                                | Measure            |
|---|---------------|---------------------------------------------------------|--------------------|
| 1 | Integrity     | Two users allocate the last unit of stock concurrently  | Never below zero   |
| 2 | Performance   | User opens a paginated list of 50k records              | p95 < 300 ms       |
| 3 | Availability  | App node restarts during business hours                 | < 1 min downtime   |
| 4 | Recoverability| Database disk failure                                   | RPO 24h, RTO 4h    |
```

**C4 Level 2 container diagram (ASCII):**
```
 [Staff Browser] --HTTPS--> [Reverse Proxy] --> [Web App (monolith)]
                                                   |        |       |
                                         SQL       |  jobs  |       | cache
                                                   v        v       v
                                           [Relational DB] [Queue] [Cache]
                                                            |
                                                            v
                                                     [Worker process] --SMTP--> [Mail Provider]
```

**Trade-off matrix (artifact):**
```
Decision: background processing for report generation
| Option             | Simplicity | Reliability | Ops cost | Fits load? | Score |
|--------------------|-----------:|------------:|---------:|-----------:|------:|
| Synchronous in req |     5      |      2      |    5     |  No (30s)  |  12   |
| DB-backed queue    |     4      |      4      |    4     |  Yes       |  16   |
| Dedicated broker   |     2      |      5      |    2     |  Yes       |  13   |
Chosen: DB-backed queue (ADR-0007). Revisit if job volume > 50/s.
```

**Fitness function - enforce layering (Example (PHP/Pest architecture test)):**
```php
arch('controllers do not touch the database directly')
    ->expect('App\Http\Controllers')
    ->not->toUse(['Illuminate\Support\Facades\DB']);

arch('domain services do not depend on HTTP')
    ->expect('App\Services')
    ->not->toUse('Illuminate\Http\Request');
```

**Fitness function - enforce layering (Example (Java/ArchUnit)):**
```java
@ArchTest
static final ArchRule layers = layeredArchitecture().consideringAllDependencies()
    .layer("Web").definedBy("..web..")
    .layer("Service").definedBy("..service..")
    .layer("Persistence").definedBy("..repository..")
    .whereLayer("Web").mayNotBeAccessedByAnyLayer()
    .whereLayer("Service").mayOnlyBeAccessedByLayers("Web")
    .whereLayer("Persistence").mayOnlyBeAccessedByLayers("Service");
```

## Anti-Patterns & Red Flags
- **Resume-driven architecture:** technology chosen because it is new, not because a
  requirement demands it.
- **Distributed monolith:** services that must be deployed together and share a database.
- **Shared-database integration:** modules coupling through each other's tables.
- **No numbers:** "high traffic" with no RPS estimate; "fast" with no latency target.
- **Big design up front with no validation:** 40-page document, zero walked-through journeys.
- **Silent single points of failure:** one disk, one node, no backup, no restore test.
- **Decisions only in people's heads:** nobody can answer "why did we choose X?".
- **Debug/maintenance endpoints exposed over HTTP** instead of CLI or pipeline tasks.
- **Synchronous chains of remote calls** where any one failure breaks the user request.

## Related Skills
- [API Design](../../architecture/api-design/SKILL.md)
- [Design Patterns](../../architecture/design-patterns/SKILL.md)
- [Scalability & Performance](../../architecture/scalability-performance/SKILL.md)
- [Requirements & User Stories](../../management/requirements-user-stories/SKILL.md)
- [Schema Design](../../database/schema-design/SKILL.md)
- [Authorization & RBAC](../../security-auth/authorization-rbac/SKILL.md)
- [Monitoring & Observability](../../devops/monitoring-observability/SKILL.md)
- [Backup & Recovery](../../database/backup-recovery/SKILL.md)
- [Documentation](../../management/documentation/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
