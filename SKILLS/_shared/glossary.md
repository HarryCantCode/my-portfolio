# Glossary

Shared vocabulary used across the Generic Skills library.

| Term | Meaning |
|---|---|
| **ACID** | Atomicity, Consistency, Isolation, Durability — the guarantees of a database transaction. |
| **ADR** | Architecture Decision Record — a short document capturing a decision, its context, options, and consequences. |
| **Acceptance Criteria** | Verifiable conditions a story must meet to be accepted, often written as *Given / When / Then*. |
| **Blast Radius** | The scope of impact if a change or component fails. |
| **Canary Release** | Rolling a change out to a small subset of users/servers before everyone. |
| **CI / CD** | Continuous Integration (automatically build & test every change) / Continuous Delivery or Deployment (automatically release). |
| **Circuit Breaker** | Pattern that stops calling a failing dependency for a cooldown period to prevent cascading failures. |
| **CSRF** | Cross-Site Request Forgery — tricking an authenticated browser into making an unwanted request. |
| **Definition of Done (DoD)** | The universal checklist a task must satisfy before it is reported complete. See [definition-of-done.md](definition-of-done.md). |
| **DDD** | Domain-Driven Design — modelling software around the business domain and its language. |
| **Design Token** | A named design value (color, spacing, radius, font size) used consistently across UI. |
| **Feature Flag** | A runtime switch that enables/disables functionality without deploying. |
| **Idempotency** | Performing an operation multiple times has the same effect as performing it once. |
| **IDOR** | Insecure Direct Object Reference — accessing another user's resource by changing an ID. |
| **Isolation Level** | How visible concurrent transactions' changes are (Read Committed, Repeatable Read, Serializable). |
| **Least Privilege** | Granting only the minimum permissions required. |
| **MFA / 2FA / TOTP** | Multi/Two-Factor Authentication; Time-based One-Time Password. |
| **Migration** | A versioned, ordered script that changes database schema. |
| **MTTR** | Mean Time To Recovery after an incident. |
| **N+1 Query** | Issuing one query for a list plus one query per item, instead of a constant number of queries. |
| **Observability** | Ability to understand internal system state from logs, metrics, and traces. |
| **OWASP Top 10** | The industry-standard list of the most critical web application security risks. |
| **Pessimistic Locking** | Locking a row when reading it (`SELECT … FOR UPDATE`) so no concurrent writer can change it. |
| **Optimistic Locking** | Detecting conflicting writes at commit time via a version/timestamp column. |
| **Policy / Guard** | Server-side authorization rule deciding whether a user may perform an action on a resource. |
| **Race Condition** | A bug where outcome depends on the timing of concurrent operations. |
| **RBAC / ABAC** | Role-Based / Attribute-Based Access Control. |
| **Regression Test** | A test proving a fixed bug stays fixed. |
| **RPO / RTO** | Recovery Point Objective (max data loss) / Recovery Time Objective (max downtime). |
| **Savepoint / Checkpoint** | A known-good snapshot of code (tag/commit) and data (DB dump) you can revert to. |
| **SLI / SLO / SLA** | Service Level Indicator (measured), Objective (target), Agreement (contractual). |
| **Soft Delete** | Marking a row deleted (e.g. `deleted_at`) instead of physically removing it. |
| **SOLID** | Single responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion. |
| **Technical Debt** | The future cost of shortcuts taken today. |
| **Thin Controller** | An HTTP handler that only parses input, authorizes, delegates to a service, and returns a response. |
| **WCAG** | Web Content Accessibility Guidelines (target level AA). |
| **XSS** | Cross-Site Scripting — injecting script into pages viewed by other users. |
| **Zero-Downtime Migration** | Schema change done in backward-compatible steps (expand → migrate → contract). |
