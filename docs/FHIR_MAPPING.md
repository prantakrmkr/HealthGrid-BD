# HealthGrid BD — FHIR R4 Mapping

See [PROJECT_PLAN.md § 9](PROJECT_PLAN.md#9-data-model--fhir-mapping) for the high-level summary. This document is the deep dive.

---

## 1. Principles

- FHIR R4 is the canonical data model.
- The database is a relational projection of FHIR resources.
- A FHIR resource can be reconstructed from a row by composition; no lossy translation.
- FHIR `id` is the same as our database `id` (UUID).
- `meta.versionId` is our row `version` (monotonically increasing per resource).
- `meta.lastUpdated` is our row `updated_at`.

---

## 2. Resource ↔ table mapping

| FHIR resource | Storage | Notes |
| --- | --- | --- |
| `Patient` | `clinical.patients` + `clinical.patient_identifiers` | Identifier partitioned for lookup speed |
| `Practitioner` | `public.users` (clinical roles) | Non-clinical users are not Practitioners |
| `Encounter` | `clinical.encounters` | status mapping below |
| `Observation` | `clinical.observations` | `value[x]` stored as JSONB; code → LOINC |
| `Location` (site) | `public.facilities` | type=site |
| `Location` (dept) | `public.departments` | type=department |
| `Organization` | `public.tenants` | tenant IS the organization |
| `MedicationRequest` | `clinical.medication_requests` | Sprint 5 |
| `MedicationDispense` | `clinical.medication_dispenses` | Sprint 5 |
| `ServiceRequest` | `clinical.service_requests` | Sprint 6 |
| `DiagnosticReport` | `clinical.diagnostic_reports` | Sprint 6 |
| `AuditEvent` | `audit.log` | Export-only mapping |

---

## 3. Encounter status mapping

| FHIR Encounter.status | HealthGrid BD |
| --- | --- |
| `planned` | appointment booked |
| `arrived` | patient at reception |
| `triaged` | triage complete |
| `in-progress` | with clinician |
| `onleave` | (reserved) |
| `finished` | encounter closed |
| `cancelled` | cancelled |
| `entered-in-error` | amended

---

## 4. Identifier systems

| Use | System URI |
| --- | --- |
| NID | `https://nid.gov.bd/id` |
| SHID | `https://dghs.gov.bd/shid` |
| Hospital MRN | `https://<tenant>.healthgrid-bd.org/mrn` |
| Phone | `tel:` |
| Passport | `https://passport.gov.bd/number` |

---

## 5. FHIR export / import

- `GET /fhir/Patient/:id` returns the FHIR `Patient` JSON.
- `POST /fhir/Patient` creates a patient from FHIR JSON.
- `GET /fhir/Patient?...` supports a minimal subset of FHIR search params.
- Bundles supported for bulk import.

---

## 6. Validation

- A FHIR resource entering the API is validated by `packages/fhir` (a TypeScript FHIR validator, dependency-free).
- Invalid resources return `422` with `validation.failed` and details.
