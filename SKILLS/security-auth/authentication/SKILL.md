---
name: authentication
description: >-
  Designs and implements secure user authentication: session vs token choice, password hashing,
  MFA/TOTP, password reset, non-destructive lockout, credential provisioning, and session hygiene.
  Activate when building or changing login, logout, registration, password, MFA, or session/token code.
---

# Authentication

## Purpose
Prove *who* a caller is, safely and recoverably. Authentication bugs give attackers whole
accounts, so every flow (login, reset, MFA, provisioning, logout) must resist guessing,
replay, fixation, enumeration, and denial-of-service against legitimate users.

## When to Use
- Adding or changing login, logout, registration, "remember me", or API token issuance.
- Implementing password reset, temporary passwords, or forced password change.
- Adding MFA/TOTP, recovery codes, or step-up authentication.
- Reviewing lockout, throttling, or session timeout behavior.
- Choosing between server sessions and JWT/bearer tokens for a new client.

## Inputs / Prerequisites
- Client types: server-rendered browser, SPA, mobile, machine-to-machine.
- Framework's built-in auth primitives (use them; never hand-roll crypto).
- Threat notes: who can reach the login page (internet vs LAN), privileged roles.
- Secret storage in place for signing keys and encryption keys
  (see [secrets-config-management](../../security-auth/secrets-config-management/SKILL.md)).

## Procedure
1. **Pick the credential transport.**
   - Browser on same site -> server-side session in an `HttpOnly; Secure; SameSite=Lax` cookie.
   - Third-party/mobile/M2M -> short-lived access token (5-15 min) + rotating refresh token,
     revocable server-side. Never put tokens in `localStorage` for browser apps.
   - If using JWT: pin the algorithm (reject `none`), verify `iss`, `aud`, `exp`, `nbf`,
     keep payload free of secrets/PII, and keep a deny-list or token version for revocation.
2. **Hash passwords** with argon2id (preferred) or bcrypt (cost >= 12) via the framework
   hasher. Rehash on login when parameters change. Never encrypt, log, or email passwords.
3. **Enforce password policy**: minimum 12 chars, allow long passphrases (>= 64), check against
   a breached-password list, no forced composition rules or periodic expiry without cause.
4. **Throttle and lock out non-destructively.** Rate-limit by `account + IP` and by IP alone.
   Progressive temporary lockout (e.g. 5 fails -> 5 min, 7+ -> 30 min) stored as
   `failed_attempts` + `locked_until`. Never delete, disable permanently, or soft-delete an
   account because of failed logins. Provide an audited admin unlock. See
   [lockout-policy.md](references/lockout-policy.md).
5. **Return generic errors.** "Invalid credentials" for unknown user, wrong password, and
   locked account alike; equalize timing (hash a dummy password for unknown users).
6. **Regenerate the session ID** on login, privilege change, and MFA completion; invalidate
   the session fully on logout (server store + cookie). Set idle (15-60 min) and absolute
   timeouts.
7. **Implement MFA/TOTP correctly.**
   - Generate a random 160-bit secret; store it **encrypted at rest**, never hashed or plain.
   - Confirm enrollment with a valid code before activating.
   - Allow +/-1 time step, reject reuse of the last accepted code, throttle attempts.
   - Issue one-time recovery codes, stored **hashed**, shown once.
   - Require MFA for privileged roles; require re-auth to disable MFA.
8. **Password reset flow.**
   - Same response whether or not the email exists.
   - Token: >= 128 bits random, stored hashed, single-use, expires in <= 60 min.
   - On success: invalidate all other sessions and outstanding reset tokens, notify the user.
9. **Admin-provisioned accounts.** Generate a cryptographically random temporary password
   (>= 16 chars), never a pattern from public data (name, birth year, employee number).
   Set `must_change_password = true` and block every route except the change-password
   screen and logout until it is changed. Deliver the password out-of-band, never in logs.
10. **Audit security events**: login success/failure, lockout, unlock, MFA enable/disable,
    password change/reset, with actor, IP, user agent, timestamp - never the secret itself.
11. **Test** each flow including the negative paths (see Checklist) in the real runtime.

## Checklist
- [ ] Passwords stored only via argon2id/bcrypt hasher; grep shows no plaintext/`md5`/`sha1` password handling.
- [ ] Session cookie flags verified in a response: `HttpOnly`, `Secure`, `SameSite`.
- [ ] Session ID differs before and after login (test asserts it).
- [ ] Logout invalidates the server-side session; replaying the old cookie returns 401/redirect.
- [ ] N failed logins produce a temporary lock; the account row still exists and unlocks after `locked_until`.
- [ ] No code path calls delete/disable on a user as a result of failed authentication.
- [ ] Login and reset responses are identical for existing and non-existing accounts.
- [ ] Reset tokens are hashed in storage, single-use, and expire (test with an expired token).
- [ ] TOTP secret column is encrypted at rest (raw DB value is ciphertext); recovery codes are hashed.
- [ ] Reused TOTP code within its window is rejected.
- [ ] Temporary passwords are random; `must_change_password` users get redirected from every protected route.
- [ ] JWTs (if used) reject `alg: none`, wrong `aud`/`iss`, and expired tokens (tests exist).
- [ ] Security events appear in the audit log without secrets.
- [ ] Universal [Definition of Done](../../_shared/definition-of-done.md) satisfied.

## Do / Don't
| Do | Don't |
|---|---|
| Use the framework's auth and hasher | Write your own hashing, token signing, or session store |
| Lock temporarily (`locked_until`) and let admins unlock | Delete or permanently disable accounts after failed logins |
| Encrypt TOTP secrets; hash recovery codes and reset tokens | Store TOTP secrets in plaintext or hash them (you need to read them back) |
| Regenerate session ID on login and privilege change | Reuse the pre-login session ID |
| Generic "invalid credentials" message | "User not found" / "Wrong password" (enables enumeration) |
| Random temp password + forced change | Default passwords like `Welcome123` or `lastname+year` |
| Short-lived access tokens + revocable refresh tokens | Year-long JWTs with no revocation |
| Store browser tokens in HttpOnly cookies | Keep tokens in `localStorage` |

## Examples
Example (Laravel/PHP) - non-destructive lockout in a login service:
```php
public function attempt(string $email, string $password, string $ip): User
{
    $key = 'login:' . Str::lower($email) . '|' . $ip;
    if (RateLimiter::tooManyAttempts($key, 10)) {
        throw new AuthenticationException('Invalid credentials.');
    }
    $user = User::where('email', $email)->first();
    if ($user?->locked_until?->isFuture()) {
        throw new AuthenticationException('Invalid credentials.');
    }
    if (! $user || ! Hash::check($password, $user->password)) {
        RateLimiter::hit($key, 900);
        $user?->registerFailedLogin();   // increments, sets locked_until; NEVER deletes
        throw new AuthenticationException('Invalid credentials.');
    }
    $user->forceFill(['failed_attempts' => 0, 'locked_until' => null])->save();
    RateLimiter::clear($key);
    request()->session()->regenerate();   // prevent session fixation
    return $user;
}
// Model casts: 'password' => 'hashed', 'two_factor_secret' => 'encrypted'
```

Example (Node/Express) - session regeneration and secure cookie:
```js
app.use(session({
  secret: process.env.SESSION_SECRET, store: redisStore, resave: false,
  saveUninitialized: false, name: '__Host-sid',
  cookie: { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 30 * 60 * 1000 },
}));

app.post('/login', loginLimiter, async (req, res, next) => {
  const user = await authService.verify(req.body.email, req.body.password); // argon2.verify
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  req.session.regenerate(err => {
    if (err) return next(err);
    req.session.userId = user.id;
    res.json({ mustChangePassword: user.mustChangePassword });
  });
});
```

Example (Django/Python) - random temporary password and forced change:
```python
temp = secrets.token_urlsafe(16)
user.set_password(temp)            # PBKDF2/argon2 per PASSWORD_HASHERS
user.must_change_password = True
user.save(update_fields=["password", "must_change_password"])
# Middleware: if request.user.must_change_password and path not in ALLOWED: redirect("password_change")
```

## Anti-Patterns & Red Flags
- `user.delete()` / `is_active = False` inside a failed-login handler (DoS vector).
- Login error text differs by case; response time differs by an order of magnitude.
- Reset token stored in plaintext, reusable, or valid for days.
- `jwt.decode(token)` without verifying signature/algorithm; secrets in JWT payload.
- MFA secret column is a plain `VARCHAR` readable in DB dumps.
- Passwords, tokens, or OTPs appear in logs, flash messages, URLs, or error reports.
- Temporary passwords derived from user attributes or a shared default.
- "Remember me" token that never expires and is not rotated on use.

## Related Skills
- [authorization-rbac](../../security-auth/authorization-rbac/SKILL.md) - what the authenticated user may do.
- [secure-coding-owasp](../../security-auth/secure-coding-owasp/SKILL.md) - CSRF, injection, A07 identification failures.
- [secrets-config-management](../../security-auth/secrets-config-management/SKILL.md) - signing/encryption keys.
- [testing-strategy](../../robustness-quality/testing-strategy/SKILL.md) - negative-path auth tests.
- [error-handling-logging](../../development/error-handling-logging/SKILL.md) - audit logging without secrets.
- [Definition of Done](../../_shared/definition-of-done.md)
