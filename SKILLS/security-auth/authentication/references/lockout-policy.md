# Reference: Non-Destructive Progressive Lockout

Lockout exists to slow attackers, not to punish the account owner. Anyone who knows a
username can trigger failed logins, so any destructive reaction (delete, deactivate,
wipe MFA) turns your lockout into a denial-of-service tool.

## State
| Field | Type | Meaning |
|---|---|---|
| `failed_attempts` | int, default 0 | Consecutive failures since last success/unlock |
| `locked_until` | timestamp, nullable | Login refused while `now < locked_until` |
| `last_failed_at` | timestamp, nullable | Optional; used to decay the counter |

Plus an independent rate limiter keyed by `account+IP` and by `IP` (protects against
credential stuffing across many accounts).

## State Machine
```
           success
  +-----------------------------+
  |                             |
  v        fail (n < 5)         |
[ACTIVE] ----------------> [ACTIVE, n++]
  |                             |
  | n reaches 5                 | n reaches 7+
  v                             v
[LOCKED 5 min]            [LOCKED 30 min]
  |  time passes / admin unlock |
  +-------------+---------------+
                v
       [ACTIVE, n kept until success or admin unlock]
```

## Rules
1. Thresholds are configuration, not constants (e.g. `AUTH_LOCK_THRESHOLDS=5:5,7:30`).
2. While locked, do not evaluate the password at all; return the same generic error.
3. A successful login resets `failed_attempts = 0`, `locked_until = null`.
4. Do not clear the rate-limiter key when thresholds are exceeded.
5. Admin unlock: requires a privileged permission, resets both fields, writes an audit
   entry `{actor, target, reason, ip, timestamp}`.
6. Notify the account owner (email/in-app) on lockout - it may signal an attack.
7. Never: `delete()`, soft delete, `is_active=false`, revoke MFA, or reset the password
   automatically as a lockout reaction.

## Tests to Write
- 4 failures -> still able to log in with the correct password.
- 5 failures -> correct password refused; row still exists; `locked_until` in future.
- Time travel past `locked_until` -> correct password accepted; counter reset.
- Admin unlock -> immediate login allowed; audit entry exists.
- Non-admin calling unlock endpoint -> 403.
- Unknown username failures -> same response body and similar latency as known username.
