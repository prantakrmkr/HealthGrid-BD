# HealthGrid BD — Clinical Workflows & Safety

See [PROJECT_PLAN.md § 16](PROJECT_PLAN.md#16-clinical-workflows--safety) for the high-level summary. This document is the deep dive.

---
## 1. Lifecycle labels

| Label | Allowed env | Sign-off required | Schema changes |
| --- | --- | --- | --- |
| EXPERIMENTAL | Sandbox only | Maintainer | Allowed, no notice |
| PILOT | Single hospital, supervised | Maintainer + clinician | Requires migration + notice |
| PRODUCTION | Any tenant | Maintainer + clinician + security + sign-off issue | Migration + 1 sprint notice |

A module cannot skip labels. The promotion issue template lives in `.github/ISSUE_TEMPLATE/module-promotion.md`.

---

## 2. Workflows in scope for v1

### 2.1 Outpatient visit
```
Reception → Register / lookup patient →
Nurse → Vitals (height, weight, BP, temp, pulse, SpO2) →
Doctor → History, examination, observations →
Doctor → Order labs / imaging →
Doctor → Prescribe medications →
Pharmacy → Dispense →
Billing → Invoice → payment → receipt →
Close encounter → publish to SHS outbox
```

### 2.2 Emergency admission
```
Reception → Register / lookup patient →
Nurse → Triage (ESI 1–5) →
Doctor → Resuscitation, exam, order →
Decision: discharge / admit / transfer →
If admit: open inpatient encounter → assign bed (Sprint 5+)
```

### 2.3 Lab order → result
```
Doctor → Create lab order (ServiceRequest) →
Lab-tech → Receive sample →
Lab device → Result →
Lab-tech → Validate, publish (DiagnosticReport) →
Doctor → Notify, see in chart
```

### 2.4 Pharmacy dispense
```
Doctor → Prescribe (MedicationRequest) →
Pharmacist → Verify →
Stock check →
Dispense (MedicationDispense) → decrement stock →
Audit log entry
```

### 2.5 Billing
```
Encounter closes →
Billable items collected (services + meds + labs) →
Invoice generated →
Payment (cash / bKash / card / insurance) →
Receipt (Bangla + English) →
Refund flow if needed (Sprint 7)
```

---

## 3. Safety design rules

1. **Audit before success** — the audit row is committed before the response returns.
2. **Idempotency** — every clinical write accepts an `Idempotency-Key`; the same key returns the same result.
3. **Soft delete** — `deleted_at` set; the row is never returned to normal queries.
4. **Electronic signatures** — prescriptions and lab results require a clinician signature (signed JWT or PKCS#7).
5. **Consent per purpose** — registration, treatment, billing, SHS each have a separate consent flag.
6. **Allergy alerts** — prescription flow blocks and warns on known allergies.
7. **Drug-drug interaction** — basic interaction check against bundled rule set; flags to clinician.

---

## 4. Promotion template

```
Module: <name>
From: EXPERIMENTAL → PILOT  (or PILOT → PRODUCTION)

Evidence:
- [ ] End-to-end tests passing on release branch
- [ ] Tenant-isolation tests passing
- [ ] Backup/restore drill within last 90 days
- [ ] Audit log reviewed for 7 days of production traffic (PILOT→PRODUCTION only)
- [ ] Clinician sign-off (linked)
- [ ] Security review (linked)
- [ ] Rollback plan documented

Post-promotion monitoring plan: <what to watch for 7 days>
```

---

## 5. Rollback

- Schema migrations are reversible; `down.sql` is mandatory.
- Data migrations are paired with reverse migrations.
- A failed PILOT triggers: revert image, run reverse migration, restore from previous night's backup if data loss.
- Post-mortem is required reading before next sprint planning.
