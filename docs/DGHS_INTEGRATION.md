# HealthGrid BD — DGHS Integration

See [PROJECT_PLAN.md § 14](PROJECT_PLAN.md#14-dghs-integration) for the high-level summary. This document is the deep dive.

---

## 1. What DGHS SHS is

The Shared Health Service (SHS) is the DGHS facility-level HIE. Hospitals publish structured messages; DGHS and other authorised subscribers consume them. HealthGrid BD acts as a **publisher** to SHS.

---

## 2. What we publish

| Event | Trigger | FHIR resource |
| --- | --- | --- |
| Patient registered / updated | After patient registry write commits | `Patient` |
| Encounter opened / closed | After encounter status change commits | `Encounter` |
| Observation published | After observation write commits | `Observation` |
| DiagnosticReport published | After lab result publish commits | `DiagnosticReport` |
| Medication dispensed | After dispensing event commits | `MedicationDispense` |
| Monthly aggregate report | Cron: 1st of month, 02:00 local | `MeasureReport` |

---

## 3. Outbox pattern

```sql
CREATE TABLE public.shs_outbox (
  id            BIGSERIAL PRIMARY KEY,
  tenant_id    UUID NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id   UUID NOT NULL,
  payload       JSONB NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending',  -- pending | published | failed
  attempts      INT NOT NULL DEFAULT 0,
  next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_error    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at  TIMESTAMPTZ
);
```

- API writes `payload` and `outbox` row in the **same transaction**.
- Worker process (`pnpm worker:shs`) drains the outbox.
- On success → `status='published'`, `published_at=now()`.
- On failure → exponential backoff; max 24h; then `status='failed'` and alert.
- Never blocks the user-facing write.

---

## 4. Authentication

- OAuth2 client credentials + mTLS (where DGHS supports).
- Sandbox credentials in `.env` (dev) or on-prem secrets store (prod).
- `DGHS_ENV=sandbox` by default; `production` requires explicit config + admin approval.

---

## 5. Retries & idempotency

- Each outbox row has a unique `resource_id` (FHIR id).
- DGHS endpoint is idempotent on resource id.
- Retry attempts: 1m, 5m, 15m, 1h, 4h, 12h, 24h. After 24h, status=failed, alert.
- Failed messages viewable in admin UI for manual re-send.

---

## 6. Configuration

```env
DGHS_SHS_BASE_URL=https://sandbox.dghs.gov.bd/shs
DGHS_SHS_CLIENT_ID=
DGHS_SHS_CLIENT_SECRET=
DGHS_SHS_TIMEOUT_MS=15000
DGHS_ENV=sandbox
```

---

## 7. Monitoring

- Outbox depth gauge.
- Publish success rate.
- p95 publish latency.
- 24h-failure count → alert.
- Per-tenant breakdown.
