# Test Matrix Template

Copy one block per use case / endpoint. Every row must end up linked to a real test name.

## Use case: <verb + resource, e.g. "Allocate stock to order">

- Entry point: `<METHOD /path>` or `<Service.method()>`
- Layer(s): unit / integration / e2e
- Acceptance criteria: AC-1, AC-2, ...

| # | Scenario | Category | Expected result | Test name | Status |
|---|---|---|---|---|---|
| 1 | Valid input by permitted role | happy path | 201 + record persisted | | |
| 2 | Missing / malformed field | validation | 422 + field error, no write | | |
| 3 | No session / token | unauthenticated | 401 or redirect to login | | |
| 4 | Authenticated but wrong role | unauthorized | 403, no write | | |
| 5 | Other user's resource ID | IDOR | 403 or 404, no data leak | | |
| 6 | Resource does not exist | not found | 404 | | |
| 7 | Empty / zero / one / max values | edge | defined behavior, no crash | | |
| 8 | Duplicate submission | idempotency | single effect | | |
| 9 | Failure mid-operation | rollback | no partial rows | | |
| 10 | Two concurrent requests on finite resource | concurrency | never oversold; one clean failure | | |
| 11 | Concurrent sequence/code generation | concurrency | unique codes, no 500 | | |

## Role x Action matrix

| Action \ Role | role-a | role-b | role-c | guest |
|---|---|---|---|---|
| view | allow | allow | deny | deny |
| create | allow | deny | deny | deny |
| update | allow | own only | deny | deny |
| delete | allow | deny | deny | deny |

Every cell = one assertion in an authorization test (allow AND deny).
