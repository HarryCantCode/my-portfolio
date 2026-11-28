# User Story Template

Copy this block into the ticket or task file. Delete hints in angle brackets.

```markdown
## Story: <short imperative title>

**Source:** <link or verbatim quote of the original request>
**Story:** As a <role>, I want <capability>, so that <benefit>.
**Priority:** <Must | Should | Could | Won't (this time)>
**Estimate:** <points or T-shirt size, filled in during planning>

### Acceptance Criteria
Scenario: <happy path>
  Given <precondition>
  When <action>
  Then <observable result>

Scenario: <validation failure>
  Given ...
  When ...
  Then ...

Scenario: <unauthorized role>
  Given ...
  When ...
  Then <403 / redirect, and no state change>

Scenario: <edge case: empty / duplicate / max size / concurrent>
  Given ...
  When ...
  Then ...

### Non-Functional Requirements
| Category | Requirement (measurable) |
|---|---|
| Performance | <e.g. p95 < 500 ms at N concurrent users> |
| Security | <roles allowed; server-side authorization; audit log> |
| Data | <volume, retention, integrity rules> |
| Accessibility | <keyboard navigable, labelled inputs, WCAG AA contrast> |
| Compatibility | <browsers / devices / breakpoints> |

### Assumptions
- [ASSUMPTION] <...>

### Open Questions
- [QUESTION] <...> (default if unanswered: <...>; blocking: yes/no)

### Out of Scope
- <...>

### Test Traceability
| Scenario | Test name / file |
|---|---|
| <happy path> | <tests/...> |

### INVEST Check
- [ ] Independent  - [ ] Negotiable  - [ ] Valuable
- [ ] Estimable    - [ ] Small       - [ ] Testable

### Confirmation
Accepted by <name/role> on <YYYY-MM-DD>.
```
