---
name: authorization-rbac
description: >-
  Enforces server-side access control using RBAC/ABAC policies, least privilege,
  ownership/tenant scoping to prevent IDOR, and audited admin overrides. Activate
  whenever adding endpoints, UI actions, roles, permissions, or multi-tenant queries.
---

# Authorization & RBAC

## Purpose
Ensure every request and action is explicitly authorized on the server for both *role capability* (can this role perform this action?) and *resource ownership/scope* (can this actor access this specific record?), eliminating privilege escalation and IDOR vulnerabilities.

## When to Use
- Adding or modifying any endpoint, route, GraphQL resolver, or background action.
- Introducing new user roles, permissions, teams, or multi-tenant boundaries.
- Reviewing code that fetches or mutates a record by user-supplied ID (`/orders/{id}`).
- Building administrative bypass/override actions (e.g. unlocking accounts, force-closing).

## Inputs / Prerequisites
- Role/permission matrix and tenant/ownership model.
- Verified actor identity from [Authentication](../authentication/SKILL.md).

## Procedure
1. **Default to deny.** Every route requires authentication and an explicit authorization check unless intentionally marked public (e.g. login, health check).
2. **Enforce server-side Policies/Guards on every mutating and sensitive read action.** Never rely solely on hidden UI buttons or coarse route-level role strings (`role:Admin`). Check resource-level policies (`authorize('update', $record)`).
3. **Scope all record lookups by ownership or tenant (prevent IDOR).** Filter queries by `owner_id = actor.id` or `tenant_id = actor.tenant_id`, or verify ownership inside the policy before returning or modifying the row.
4. **Apply least privilege everywhere:**
   - Grant users and service tokens only the minimum permissions needed.
   - Separate read permissions from write/approve/delete permissions.
   - Never reuse an admin credential or super-user flag for routine jobs.
5. **Prevent privilege escalation on user/role updates.** Whitelist editable profile fields explicitly; forbid mass-assigning `role`, `is_admin`, `tenant_id`, or `permissions` in self-service endpoints.
6. **Audit every sensitive and administrative action.** Record `actor_id`, `action`, `target_type`, `target_id`, `timestamp`, `ip_address`, and reason when an admin unlocks an account, changes roles, or overrides a workflow.
7. **Test authorization negatively in automated suites.** Every protected endpoint needs tests proving unauthenticated (`401`) and unauthorized/cross-tenant (`403` or `404`) requests are rejected.

## Checklist
- [ ] All non-public routes require authentication and explicit server-side authorization.
- [ ] Every mutating action invokes a resource Policy/Guard, not just UI hiding or route middleware.
- [ ] Direct object lookups (`/items/{id}`) verify ownership or tenant membership (IDOR blocked).
- [ ] Role, permission, and tenant fields cannot be mass-assigned by non-admin callers.
- [ ] Admin overrides and role changes write immutable audit log entries.
- [ ] Automated tests verify 401/403 behavior across roles and cross-user/cross-tenant access.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Enforce policies on the server for every action | Hide a button in the UI and skip the backend check |
| Scope queries by `tenant_id` or `owner_id` | Query `Model::findOrFail($id)` without an ownership check |
| Return `403` (or `404` to hide existence) for unauthorized IDs | Leak record titles/metadata in error messages to non-owners |
| Write audit logs for role changes and admin overrides | Allow silent privilege modifications without an audit trail |
| Keep authorization logic in dedicated Policy/Guard modules | Scatter `if (user.role === 'admin')` across 40 templates |

## Examples

**Example (Laravel/PHP) — Policy + Controller authorization + negative Pest test:**
```php
// Policy
class DocumentPolicy
{
    public function update(User $user, Document $doc): bool
    {
        return $doc->tenant_id === $user->tenant_id
            && ($doc->owner_id === $user->id || $user->hasPermission('documents.manage'));
    }
}

// Controller
public function update(UpdateDocumentRequest $request, Document $document): JsonResponse
{
    $this->authorize('update', $document);
    // delegate to service...
}
```

**Example (Node.js/Express) — Tenant-scoped query + role guard middleware:**
```js
function requirePermission(perm) {
  return (req, res, next) => {
    if (!req.user?.permissions?.includes(perm)) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Insufficient permissions.' } });
    }
    next();
  };
}

app.patch('/api/v1/invoices/:id', requireAuth, requirePermission('invoices.edit'), async (req, res) => {
  // Tenant scoping prevents IDOR across organizations
  const invoice = await Invoice.findOne({ where: { id: req.params.id, tenantId: req.user.tenantId } });
  if (!invoice) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Invoice not found.' } });
  // update via service...
});
```

## Anti-Patterns & Red Flags
- **Client-Side-Only Security:** disabling forms in React/Vue/Blade while leaving `POST`/`DELETE` endpoints unprotected.
- **IDOR via Sequential IDs:** `/api/reports/1042` readable by changing `1042` to `1043`.
- **Trusting Client-Sent Role/Tenant Headers:** reading `X-User-Role` or `req.body.user_id` instead of verified session/JWT claims.
- **Super-Admin Bypass Everywhere:** skipping state/integrity invariants for admins when they should only bypass ownership, not data integrity.

## Related Skills
- [Authentication](../authentication/SKILL.md)
- [Secure Coding (OWASP)](../secure-coding-owasp/SKILL.md)
- [API Design](../../architecture/api-design/SKILL.md)
- [Testing Strategy](../../robustness-quality/testing-strategy/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
