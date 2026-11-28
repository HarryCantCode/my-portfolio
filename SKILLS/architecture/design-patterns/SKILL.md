---
name: design-patterns
description: >-
  Applies SOLID principles, layered architecture, thin controllers, domain services,
  and tactical DDD patterns while avoiding premature abstraction. Activate when
  structuring new modules, refactoring fat controllers/models, or choosing abstractions.
---

# Design Patterns & Layered Architecture

## Purpose
Keep business logic testable, readable, and isolated from HTTP/framework plumbing. Enforce clear dependency direction so transport, UI, and persistence can evolve without rewriting core domain rules.

## When to Use
- Creating a new module, service, or workflow that touches multiple entities.
- Refactoring a controller or handler exceeding ~20 lines per action or containing business rules.
- Deciding between Service, Action, Repository, Strategy, or Factory patterns.
- Reviewing code where domain logic is duplicated across controllers, jobs, and CLI commands.

## Inputs / Prerequisites
- Module boundaries and ownership from [System Design](../system-design/SKILL.md).
- Existing codebase conventions and test suite setup.

## Procedure
1. **Enforce strict downward layer dependencies:**
   ```
   [HTTP Controller / CLI / Job]  (Parse input, Authorize, Delegate, Format output)
                 |
                 v
   [Validation / Auth Policy]     (Schema checks, RBAC/ABAC guards)
                 |
                 v
   [Domain Service / Action]      (Business rules, Transactions, Events)
                 |
                 v
   [Model / Repository / Gateway] (Persistence queries, External API adapters)
   ```
   Inner layers must never import HTTP request/response objects or UI templates.
2. **Keep controllers thin (<= 20 lines per action).** A controller method should do only four things: validate input, authorize the actor, call one service/action, and return a formatted response.
3. **Apply SOLID pragmatically:**
   - **S**ingle Responsibility: split classes by reason to change, not arbitrarily into tiny fragments.
   - **O**pen/Closed & **S**trategy: extract a strategy interface only when 2+ variants actually exist.
   - **L**iskov Substitution: subtypes must honor parent pre/postconditions without throwing unexpected errors.
   - **I**nterface Segregation: prefer small, role-focused interfaces over bloated "manager" interfaces.
   - **D**ependency Inversion: depend on ports/interfaces for volatile external systems (payment, mail, storage).
4. **Choose the right structural pattern:**
   - **Service / Application Service:** coordinates multi-entity workflows and database transactions.
   - **Single-Action Class (`CreateOrderAction`):** isolates one complex operation when a service grows too broad.
   - **Repository / Query Object:** wraps complex reusable queries; skip thin pass-through repositories over an already-clean ORM.
   - **Value Object (DDD):** wraps validated domain primitives (Money, DateRange, Email) to eliminate primitive obsession.
5. **Apply the Rule of Three before abstracting.** Wait until you see the third concrete duplication before introducing factories, base classes, or generic frameworks.

## Checklist
- [ ] Controllers/handlers contain zero business logic, zero direct multi-table updates, and stay concise (<= 20 lines per action).
- [ ] Domain services take plain DTOs/primitives/domain objects, never raw HTTP `Request` objects.
- [ ] Multi-step mutations and transaction boundaries live in the service/action layer.
- [ ] External third-party clients sit behind thin adapter interfaces so tests can substitute fakes.
- [ ] Every new interface or pattern has at least two concrete implementations or a clear testability need.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Pass validated DTOs/arrays into services | Pass HTTP `Request` or session objects into services |
| Put shared logic in a service used by web + CLI + queue | Duplicate business rules in controllers and cron jobs |
| Use Value Objects for Money (`amount`, `currency`) | Use floats for money or raw strings everywhere |
| Wait for 2-3 real variants before using Strategy/Factory | Create `AbstractFactoryProviderImpl` for one class |
| Compose small focused behaviors | Build deep 5-level inheritance hierarchies |

## Examples

**Example (Laravel/PHP) — Thin controller delegating to a transactional service:**
```php
// Controller: <= 15 lines, HTTP concerns only
public function approve(ApproveOrderRequest $request, Order $order, OrderApprovalService $service): JsonResponse
{
    $this->authorize('approve', $order);
    $updated = $service->approve($order, $request->user(), $request->validated('note'));

    return response()->json(new OrderResource($updated));
}

// Service: owns transaction, invariants, and state transition
final class OrderApprovalService
{
    public function approve(Order $order, User $actor, ?string $note): Order
    {
        return DB::transaction(function () use ($order, $actor, $note) {
            $locked = Order::query()->lockForUpdate()->findOrFail($order->id);
            if (! $locked->canTransitionTo(OrderStatus::Approved)) {
                throw new DomainConflictException('Order cannot be approved in its current state.');
            }
            $locked->update(['status' => OrderStatus::Approved, 'approved_by' => $actor->id]);
            AuditLog::record($actor, 'order.approved', $locked, ['note' => $note]);
            return $locked;
        });
    }
}
```

**Example (Python/Django) — Thin view delegating to a domain service:**
```python
# views.py
@require_POST
@login_required
def approve_order(request, order_id: int):
    order = get_object_or_404(Order, pk=order_id)
    if not can_approve_order(request.user, order):
        return HttpResponseForbidden()
    updated = approve_order_service(order_id=order.id, actor=request.user, note=request.POST.get("note"))
    return JsonResponse({"id": updated.id, "status": updated.status})

# services.py
@transaction.atomic
def approve_order_service(*, order_id: int, actor: User, note: str | None) -> Order:
    order = Order.objects.select_for_update().get(pk=order_id)
    if order.status != Order.Status.PENDING:
        raise InvalidStateError("Only pending orders can be approved.")
    order.status = Order.Status.APPROVED
    order.approved_by = actor
    order.save(update_fields=["status", "approved_by", "updated_at"])
    return order
```

## Anti-Patterns & Red Flags
- **Anemic Domain + God Service:** one 2,000-line `SystemService` that handles everything.
- **Fat Controller:** 100-line controller methods running SQL, sending emails, and formatting CSVs inline.
- **Pass-Through Repository:** `UserRepo.findById(id)` calling `User.find(id)` with zero added value.
- **Speculative Generality:** interfaces with only one implementation that is never mocked or swapped.
- **Leaky Abstraction:** service layer throwing `HttpNotFoundException` instead of domain exceptions.

## Related Skills
- [System Design](../system-design/SKILL.md)
- [Clean Code Standards](../../development/clean-code-standards/SKILL.md)
- [Transactions & Integrity](../../database/transactions-integrity/SKILL.md)
- [Authorization & RBAC](../../security-auth/authorization-rbac/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
