# Design Doc: <System or Feature Name>

- **Author(s):** <name>
- **Reviewers:** <names>
- **Status:** Draft | In Review | Approved | Implemented
- **Last updated:** YYYY-MM-DD

## 1. Problem Statement
<One paragraph: who has what problem, and why it matters now.>

## 2. Goals and Non-Goals
**Goals**
- <measurable goal>

**Non-Goals**
- <explicitly out of scope>

## 3. Requirements
**Functional:** <link to user stories / acceptance criteria>

**Quality attribute scenarios (ranked):**
| # | Attribute | Scenario (source -> stimulus -> response) | Measure |
|---|---|---|---|
| 1 | | | |

**Constraints:** <team, budget, hosting, compliance, deadlines>

## 4. Load Estimates
| Metric | Now | 1 year | 3 years |
|---|---|---|---|
| Users / concurrent users | | | |
| Peak requests per second | | | |
| Read : write ratio | | | |
| Data volume | | | |

## 5. Architecture
### 5.1 Context (C4 Level 1)
```
[User] --> [This System] --> [External System]
```
### 5.2 Containers (C4 Level 2)
```
[Browser] --> [Web App] --> [Database]
                  |
                  +--> [Queue] --> [Worker]
```
### 5.3 Modules and Data Ownership
| Module | Responsibility | Owns entities | Consistency |
|---|---|---|---|
| | | | strong / eventual |

## 6. Interfaces and Integrations
| From -> To | Sync/Async | Contract | Timeout | Retry / Idempotency | On failure |
|---|---|---|---|---|---|
| | | | | | |

## 7. Cross-Cutting Concerns
- **Security:** authentication, authorization (server-side), secrets, data classification.
- **Observability:** logs, metrics, traces, alerts for critical paths.
- **Data protection:** backups, RPO/RTO, restore test cadence.
- **Deployment:** environments, migration strategy, rollback plan.

## 8. Alternatives Considered
<Summarize; link the ADRs that hold full trade-off analysis.>

## 9. Risks and Open Questions
| Risk / Question | Impact | Owner | Mitigation / Due |
|---|---|---|---|
| | | | |

## 10. Rollout Plan
<Phases, feature flags, migration steps, success metrics.>
