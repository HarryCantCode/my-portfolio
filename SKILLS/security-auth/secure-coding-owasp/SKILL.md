---
name: secure-coding-owasp
description: >-
  Applies defense-in-depth protections mapped to the OWASP Top 10: injection prevention,
  XSS encoding, CSRF, SSRF, mass assignment, safe file uploads, zero unauthenticated
  debug/migration routes, and dependency auditing. Activate for all code handling input.
---

# Secure Coding (OWASP)

## Purpose
Prevent common, high-impact web and API vulnerabilities by building defense-in-depth into every layer: validated inputs, parameterized queries, context-aware output encoding, strict attack-surface minimization, and clean dependencies.

## When to Use
- Writing any endpoint, form, SQL/ORM query, template, file upload, or outbound HTTP call.
- Reviewing code for security vulnerabilities before merge or release.
- Auditing third-party dependencies or production HTTP route exposure.

## Inputs / Prerequisites
- Authentication and authorization rules ([Authentication](../authentication/SKILL.md), [Authorization & RBAC](../authorization-rbac/SKILL.md)).
- List of external integrations, file upload flows, and user-rendered HTML/Markdown fields.

## Procedure
1. **Prevent Injection (SQL, Command, LDAP, NoSQL):**
   - Always use parameterized queries / prepared statements / ORM bindings.
   - Never interpolate variables into SQL, `ORDER BY` clauses, or shell commands (`exec`, `shell_exec`); whitelist identifiers and use array-argument process APIs.
2. **Prevent Cross-Site Scripting (XSS):**
   - Rely on auto-escaping templates (`{{ }}` in Blade/Jinja/Twig, JSX text nodes).
   - Never render unsanitized user input into raw HTML sinks (`{!! !!}`, `dangerouslySetInnerHTML`, `v-html`). If rich text is required, sanitize with a strict allowlist (e.g. DOMPurify).
   - Set a restrictive `Content-Security-Policy` (CSP) and `HttpOnly`, `Secure`, `SameSite=Lax|Strict` cookies.
3. **Prevent Mass Assignment & Broken Validation:**
   - Explicitly declare mass-assignable allowlists (`$fillable`, explicit DTO fields, Zod/Pydantic schemas) — never bind raw `request.body` / `$request->all()` directly to models.
   - Validate types, lengths, ranges, and MIME/magic-bytes (for uploads) server-side.
4. **Prevent CSRF & SSRF:**
   - Require CSRF tokens on all cookie-authenticated state-changing requests.
   - For server-side outbound fetches (webhooks, URL previews), allowlist schemes (`https` only), resolve DNS, and block loopback/private/link-local IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`).
5. **Eliminate Unauthenticated Maintenance & Debug Backdoors:**
   - Zero HTTP endpoints for migrations, seeders, cache clears, phpinfo, or DB admin (`GET /run-migrations` is strictly forbidden). Run operational tasks via CLI/CI only.
   - Disable debug mode (`APP_DEBUG=false`, `NODE_ENV=production`) in staging/production.
6. **Secure File Uploads & Downloads:**
   - Generate random UUID filenames, validate real MIME/content (not just extension), enforce size limits, store outside the public webroot, and serve downloads with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`.
7. **Audit Dependencies Continuously:**
   - Run `npm audit`, `composer audit`, `pip-audit`, or Dependabot/Snyk in CI and patch critical/high CVEs promptly.

## Checklist
- [ ] All database queries use parameter binding; dynamic sort/filter identifiers are strictly whitelisted.
- [ ] All user-supplied output is auto-escaped or sanitized through an HTML allowlist; no unsafe raw HTML sinks exist.
- [ ] All state-changing endpoints validate input explicitly via allowlisted fields (no raw body mass-assignment).
- [ ] Cookie-auth forms/mutations enforce CSRF protection; cookies use `HttpOnly`, `Secure`, and `SameSite`.
- [ ] Outbound server HTTP calls validate schemes and block private/metadata IP ranges (SSRF protection).
- [ ] Zero unauthenticated debug, seeder, or migration HTTP routes exist; debug mode is off in non-local envs.
- [ ] Dependency vulnerability scan (`composer audit` / `npm audit` / `pip-audit`) passes with zero critical/high unaddressed CVEs.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Use parameterized bindings (`WHERE email = ?`) | Concatenate user input (`"WHERE email = '" + email + "'"`) |
| Whitelist `$fillable` / validated DTO fields | Pass `$request->all()` or `req.body` straight to `Model.create()` |
| Run migrations via CLI / deploy pipeline | Expose `/run-migrations` or `/reset-db` HTTP routes |
| Validate uploaded file MIME bytes and store outside webroot | Save uploaded `.php`/`.html` files by original name in `public/` |
| Set `SameSite`, `HttpOnly`, `Secure` on session cookies | Store session tokens in `localStorage` where XSS can read them |

## Examples

**Example (Laravel/PHP) — Safe whitelisted sorting + explicit validated fields:**
```php
$allowedSorts = ['created_at', 'total_amount', 'status'];
$sort = in_array($request->query('sort'), $allowedSorts, true) ? $request->query('sort') : 'created_at';
$dir = $request->query('dir') === 'asc' ? 'asc' : 'desc';

$orders = Order::query()
    ->where('tenant_id', $request->user()->tenant_id)
    ->orderBy($sort, $dir)
    ->paginate(25);
```

**Example (Python/Django) — Safe parameterized query + SSRF IP check:**
```python
import ipaddress, socket
from urllib.parse import urlparse

def assert_safe_public_url(raw_url: str) -> None:
    parsed = urlparse(raw_url)
    if parsed.scheme != "https" or not parsed.hostname:
        raise ValueError("Only HTTPS URLs are allowed.")
    ip = ipaddress.ip_address(socket.gethostbyname(parsed.hostname))
    if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
        raise ValueError("Blocked non-public destination IP.")
```

## Anti-Patterns & Red Flags
- **Temporary Debug Routes Left Behind:** `Route::get('/debug-migrate', ...)` or test bypass flags committed to main.
- **SQL Injection in `orderByRaw` / `whereRaw`:** passing query parameters into raw query helpers.
- **Client-Side-Only File Validation:** checking `<input accept=".pdf">` in HTML without inspecting server-side bytes.
- **Ignoring `npm audit` / Outdated Dependencies:** running frameworks with known remote code execution CVEs.

## Related Skills
- [Authentication](../authentication/SKILL.md)
- [Authorization & RBAC](../authorization-rbac/SKILL.md)
- [Secrets & Config Management](../secrets-config-management/SKILL.md)
- [Defensive Programming](../../robustness-quality/defensive-programming/SKILL.md)
- [Code Review](../../development/code-review/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
