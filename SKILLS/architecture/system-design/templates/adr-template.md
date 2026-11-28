# ADR-NNNN: <Short decision title in imperative form>

<!--
Usage:
- Copy to docs/adr/NNNN-short-title.md (zero-padded, sequential, never reused).
- One decision per ADR. Keep it to 1-2 pages.
- Once Accepted, do not rewrite history. To change the decision, write a new ADR
  that supersedes this one and update the Status line here.
-->

- **Status:** Proposed | Accepted | Rejected | Deprecated | Superseded by ADR-XXXX
- **Date:** YYYY-MM-DD
- **Deciders:** <names / roles>
- **Consulted:** <people or teams whose input was sought>
- **Related:** <ADR links, tickets, design docs>

## Context
<What problem forces this decision? Describe the situation, constraints (team, budget,
hosting, deadlines, regulations), and relevant numbers (load, data size, latency targets).
State facts, not the solution.>

## Decision Drivers
Ranked quality attributes and constraints this decision must satisfy:
1. <e.g. Data integrity under concurrent writes>
2. <e.g. Operable by a 2-person team without a dedicated ops engineer>
3. <e.g. p95 latency < 300 ms for list views>

## Considered Options
1. <Option A - include the simplest viable option or "do nothing">
2. <Option B>
3. <Option C>

## Trade-off Analysis
| Driver / Criterion | Option A | Option B | Option C |
|---|---|---|---|
| <Driver 1> | | | |
| <Driver 2> | | | |
| <Driver 3> | | | |
| Cost (build + run) | | | |
| Reversibility | | | |

## Decision
We will <chosen option>, because <direct link to the drivers above>.

## Consequences
**Positive**
- <what becomes easier or safer>

**Negative / accepted risks**
- <what becomes harder; what we are knowingly giving up>

**Neutral / follow-ups**
- <new work created, e.g. "add monitoring for queue depth">

## Validation
<How will we know this decision works? Metrics, fitness functions, tests, or a review
date. Example: "Revisit if job volume exceeds 50/s or p95 queue latency > 60 s.">

## Rollback / Exit Strategy
<How would we reverse or migrate away from this decision, and roughly at what cost?>
