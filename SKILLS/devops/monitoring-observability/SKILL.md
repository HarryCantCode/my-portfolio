---
name: monitoring-observability
description: >-
  Implements the three pillars of observability (logs, metrics, traces), health vs
  readiness probes, SLI/SLO targets, symptom-based alerting, and incident runbooks/
  postmortems. Activate when instrumenting services or responding to incidents.
---

# Monitoring & Observability

## Purpose
Detect production degradation before users report it, isolate root causes in minutes using correlated telemetry, and turn every incident into durable systemic improvements via blameless postmortems.

## When to Use
- Shipping a new service, API, background queue, or critical workflow.
- Configuring health checks, dashboards, SLI/SLO targets, or alert thresholds.
- Responding to an active outage or writing a post-incident review.

## Inputs / Prerequisites
- Structured logging setup ([Error Handling & Logging](../../development/error-handling-logging/SKILL.md)).
- Service architecture, critical user journeys, and availability/latency expectations.

## Procedure
1. **Instrument the Four Golden Signals** on every service:
   - **Latency:** p50, p95, p99 duration of requests and jobs (separating success vs error latency).
   - **Traffic:** requests/sec, jobs/min, active connections.
   - **Errors:** 5xx rate, failed queue jobs, dead-letter queue depth.
   - **Saturation:** CPU, memory, DB connection pool usage, disk space, queue lag.
2. **Expose distinct `/health` (liveness) and `/ready` (readiness) endpoints:**
   - `/health`: lightweight check that the process event loop/worker is alive (never queries external APIs).
   - `/ready`: verifies required dependencies (primary DB, Redis) respond within timeout; returns `503` if degraded so load balancers stop sending traffic.
3. **Correlate telemetry with `request_id` / `trace_id`.** Pass trace headers across HTTP calls and queue jobs so logs, metrics, and traces link together.
4. **Define SLIs and SLOs per critical journey** (e.g. *Availability: 99.9% of non-4xx API requests succeed; Latency: 95% complete in < 300 ms*) and alert on **SLO burn rate / user-facing symptoms**, not noisy CPU spikes.
5. **Pair every page/alert with a runbook:** what the alert means, dashboard links, immediate triage commands, mitigation steps (rollback, disable flag, scale workers), and escalation path.
6. **Run incidents calmly and write a blameless postmortem** within 48h of resolution: timeline, root cause, blast radius, what worked, and tracked corrective actions with owners and due dates.

## Checklist
- [ ] Structured JSON logs include `request_id`/`trace_id`, service name, and zero secrets/PII.
- [ ] Distinct `/health` (liveness) and `/ready` (readiness with bounded DB/cache ping) endpoints exist.
- [ ] Golden Signals (latency percentiles, traffic, error rate, saturation/queue depth) are visible on a dashboard.
- [ ] Every paging alert triggers on user-impacting symptoms/SLO burn and links to an actionable runbook.
- [ ] Failed background jobs trigger alerts when dead-letter queues grow or lag breaches budget.
- [ ] Postmortems focus on systemic fixes rather than blaming individuals, with tracked follow-up tickets.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Alert on elevated 5xx rate, queue lag, or SLO burn | Page engineers at 3 AM for momentary 80% CPU spikes |
| Separate `/health` (process alive) from `/ready` (DB/Redis ok) | Check third-party email/payment APIs in `/health` |
| Track p95 and p99 latency histograms | Look only at average latency (hides tail outages) |
| Write blameless postmortems with concrete action items | Blame "human error" without fixing the missing guardrail |
| Attach runbooks to every actionable alert | Send cryptic alerts with no mitigation instructions |

## Examples

**Example (Node.js/Express & Laravel/PHP) — `/ready` probe checking DB + Redis with bounded timeout:**
```js
// Node.js / Express
app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));

app.get('/ready', async (_req, res) => {
  try {
    await Promise.race([
      Promise.all([db.$queryRaw`SELECT 1`, redis.ping()]),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 1500)),
    ]);
    res.status(200).json({ status: 'ready' });
  } catch (err) {
    res.status(503).json({ status: 'not_ready' });
  }
});
```
```php
// Laravel / PHP
Route::get('/ready', function () {
    try {
        DB::connection()->getPdo();
        Redis::connection()->ping();
        return response()->json(['status' => 'ready'], 200);
    } catch (Throwable $e) {
        return response()->json(['status' => 'not_ready'], 503);
    }
});
```

**Example (Blameless Postmortem Outline):**
```markdown
## Incident Summary (Date, Duration, Severity, Blast Radius)
## Timeline (UTC timestamps: detection -> triage -> mitigation -> recovery)
## Root Cause (5 Whys)
## What Went Well / What Hurt Recovery
## Action Items (Preventive + Detective, with Owner & Due Date)
```

## Anti-Patterns & Red Flags
- **Alert Fatigue:** 50 noisy Slack/email alerts a day until everyone mutes the channel and misses a real outage.
- **Average-Only Latency Metrics:** 50 ms average hiding 15-second p99 timeouts for 5% of users.
- **Liveness Checking Downstream APIs:** third-party outage causes Kubernetes/Docker to restart-loop your healthy app.
- **Unmonitored Cron/Queue Workers:** jobs failing silently for days with zero dead-letter alert.

## Related Skills
- [Error Handling & Logging](../../development/error-handling-logging/SKILL.md)
- [Scalability & Performance](../../architecture/scalability-performance/SKILL.md)
- [Environments & Deployment](../environments-deployment/SKILL.md)
- [Debugging & Root Cause](../../development/debugging-root-cause/SKILL.md)
- [Documentation](../../management/documentation/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
