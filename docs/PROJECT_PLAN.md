# HealthGrid BD — Project Planning Document

**Bangladesh Unified Healthcare Operating System**

| | |
| --- | --- |
| Status | Draft v0.1 — Sprint 1 in progress |
| Owner | Pranta Kumar Roy (founder) + HealthGrid BD community |
| License | MIT |
| Repo | https://github.com/prantakrmkr/HealthGrid-BD |
| Last updated | 2026-12-08 |

> This is the master plan, 18 sections. Each section links to a deep-dive doc under `docs/`. Treat this file as the canonical source of intent; deeper files are the canonical source of implementation detail. When they disagree, the deeper file wins for code, this file wins for direction.

---

## Table of contents

1. [Executive Summary](#1-executive-summary)
2. [Vision & Mission](#2-vision--mission)
3. [Market & Problem Analysis](#3-market--problem-analysis)
4. [Stakeholders & User Personas](#4-stakeholders--user-personas)
5. [Functional Requirements](#5-functional-requirements)
6. [Non-Functional Requirements](#6-non-functional-requirements)
7. [System Architecture](#7-system-architecture)
8. [Technology Stack](#8-technology-stack)
9. [Data Model & FHIR Mapping](#9-data-model--fhir-mapping)
10. [Multi-Tenancy & Tenant Isolation](#10-multi-tenancy--tenant-isolation)
11. [Security & Privacy](#11-security--privacy)
12. [Authentication & Authorization](#12-authentication--authorization)
13. [Localization (Bangla + English)](#13-localization-bangla--english)
14. [DGHS Integration](#14-dghs-integration)
15. [Hybrid Deployment Strategy](#15-hybrid-deployment-strategy)
16. [Clinical Workflows & Safety](#16-clinical-workflows--safety)
17. [Development Roadmap & Sprints](#17-development-roadmap--sprints)
18. [KPIs, Metrics & Observability](#18-kpis-metrics--observability)

---

## 1. Executive Summary

HealthGrid BD is a unified, open-source healthcare operating system for Bangladesh. It bundles hospital administration, clinical workflows, laboratory, pharmacy, billing, and reporting into a single multi-tenant platform that any Bangladeshi hospital — from a 20-bed Upazila Health Complex to a 1,000-bed tertiary hospital — can adopt and operate. It is FHIR-native, integrates with the DGHS SHS (Shared Health Service), runs in Bangla and English, and is designed to keep working when the internet is down.

### Why now

- The Government of Bangladesh is rolling out DGHS SHS for facility-level health information exchange. Hospitals need a system that can publish and consume SHS messages.
- Most existing HMIS products in Bangladesh are either proprietary (high cost, vendor lock-in) or single-tenant (no scale).
- Bangla-first UIs are rare; clinical staff prefer Bangla, and patients almost always need Bangla.
- Hospital budgets cannot afford per-seat SaaS pricing. Open source + self-hosting is the only viable path.

### What we are building (Sprint 1 scope)

A monorepo with three runnable pieces — **Web (Next.js)**, **API (NestJS)**, **PostgreSQL 15** — plus the foundational contracts, schemas, and CI that everything else in 2026 will depend on. Mobile (Flutter) and desktop (kiosk) are deferred; they will live in the same monorepo once the platform core is stable.

### How we ship

- **Self + AI + Open Source** — small human team using AI pair-programming for the heavy lifting, accepting outside contributions from clinicians and engineers.
- **Hybrid cloud + on-prem** — cloud staging for development and small hospitals, on-premise servers for large hospitals and offline-capable deployments.
- **Phased clinical safety** — every module is labelled EXPERIMENTAL → PILOT → PRODUCTION. No incomplete feature ships as production-ready.

### Hardware reality

The reference developer machine is a 4GB / Intel Core i3-8130U laptop. We design Sprint 1 so it can be developed on this machine. Heavy services (Flutter builds, multiple containers, Redis, monitoring stack) run on a cloud staging host, not locally.

---

## 2. Vision & Mission

### Vision

Every Bangladeshi hospital runs on a single, FHIR-native, privacy-first operating system that connects to DGHS, supports Bangla + English, and works even when the internet goes down.

### Mission

Build and maintain the open-source software, documentation, and community that make the vision real — and that any hospital can adopt without paying per-seat license fees.

### Principles

1. **Patient-first.** Every design decision starts with the question "does this help a clinician help a patient?".
2. **Bangla-native.** Bangla is not a translation of English; it is a first-class locale with its own numerals, date formats, and address conventions.
3. **FHIR-native, not FHIR-wrapped.** FHIR resources are the data model, not a serialization layer bolted on after the fact.
4. **Default to denial.** Security and privacy: deny by default, allow by explicit policy, audit everything.
5. **Offline-capable.** The rural hospital with a flaky internet connection is the primary user, not the edge case.
6. **Open by default, private when needed.** Code is open; patient data is private; aggregate public-health metrics are open.
7. **Small machines welcome.** A 4GB laptop should be able to develop, and a Raspberry Pi-class machine should be able to run a small clinic.

### Non-goals (v1)

- We are not building an insurance claims clearinghouse.
- We are not building a national patient identifier registry; we integrate with NID and SHID where they exist.
- We are not building AI diagnosis; we leave room for AI but the v1 platform is deterministic software.
- We are not building a telemedicine product; we leave the call surface to be pluggable.

---

## 3. Market & Problem Analysis

### Bangladesh healthcare landscape (2025)

- ~600+ Upazila Health Complexes (UHC), ~60+ District Hospitals (DH), ~50+ Medical College Hospitals (MCH), plus thousands of private clinics and diagnostic centres.
- DGHS runs the SHS (Shared Health Service) — a national HIE for facility reporting.
- Most hospitals use either a legacy on-prem HMIS (often VB/Access-era), no HMIS at all, or proprietary SaaS that costs more than the hospital's annual IT budget.
- Bangla literacy in clinical workflows is high; English literacy is moderate; mixed usage is the norm.

### Pain points we directly address

| Pain point | HealthGrid BD answer |
| --- | --- |
| Vendor lock-in and per-seat SaaS pricing | MIT-licensed, self-hostable, no per-seat |
| English-only UIs that nurses struggle with | Bangla-first UI, with English toggle |
| No DGHS SHS submission | First-class SHS publisher + subscriber |
| Data dies when internet goes down | Offline-first sync with version vectors |
| Cross-hospital data portability is rare | FHIR R4 export/import out of the box |
| Patient records duplicated across visits | Patient Registry with deterministic + probabilistic match |
| Audit trails missing or after-the-fact | Audit log as a primary table, not a sidecar |

### Competitors / adjacent projects

- **OpenMRS** — Java/Tomcat, hospital-grade, but heavy and not Bangla-first.
- **Bahmni** — distributions on top of OpenMRS; same caveats.
- **HAPI FHIR** — excellent FHIR server, but a library, not a hospital OS.
- **EHR.Network** — Indian FHIR platform; closed core.
- **DHIS2** — strong in aggregate reporting, not in patient-level workflows.

HealthGrid BD sits in the gap: FHIR-native like HAPI, hospital-grade like OpenMRS, Bangla-first like nothing else, and bundled as a multi-tenant OS rather than a library.

### Go-to-market (early)

1. **Sandbox** — anyone can `docker compose up` a tenant in minutes.
2. **Pilot** — one friendly UHC adopts for 90 days, supervised, free.
3. **Pilot expansion** — three to five UHCs, with on-prem deployment.
4. **District** — one full district's hospitals on HealthGrid BD, connected to DGHS SHS.

We are not raising VC funding for v1. The platform is built lean by contributors; adoption is by hospitals that want self-hosted open source.

---

## 4. Stakeholders & User Personas

### Stakeholders

| Stakeholder | Interest |
| --- | --- |
| Patients | Their data is correct, private, and accessible when needed |
| Clinicians (doctors, nurses, paramedics) | Efficient workflows, Bangla UI, no missing information |
| Hospital administrators | Bed occupancy, billing, staff productivity, DGHS reporting |
| DGHS / public health | Aggregate metrics via SHS, outbreak detection |
| Ministry of Health & Family Welfare | Policy compliance, equity of access |
| Open-source contributors | Code that is readable, tested, and impactful |
| Founders / maintainers | Sustainable project, clear governance |

### Primary personas

#### Persona A — Nurse Lata, 32, UHC Sylhet
- Speaks Bangla, reads some English.
- Registers 40+ patients per shift; uses the system 6+ hours per day.
- Phone is her only personal computer; workstation is shared.
- Pain: "English UI slows me down. Patient addresses in English don't match what patients tell me."

#### Persona B — Dr. Rahman, 45, District Hospital
- MBBS, sees 60+ outpatients per day.
- Needs fast access to the patient's history, allergies, current medications.
- Pain: "I have 5 minutes per patient. If your system takes 90 seconds to load a chart, I won't use it."

#### Persona C — IT Officer Kamal, 28, MCH Dhaka
- Manages the on-prem server, runs backups, integrates with DGHS.
- Needs clear dashboards, simple ops, no surprises.
- Pain: "Last vendor's outage cost us 3 days. I need a system I can restart, not a system I have to beg the vendor to fix."

#### Persona D — Hospital Director, MCH
- Needs occupancy, revenue, staff productivity, DGHS submission status.
- Pain: "I have 5 different dashboards. None of them agree."

#### Persona E — Patient Anwar, 60, rural
- Visits the UHC once a year; does not use a smartphone.
- Wants his prescription in Bangla, his next appointment in Bangla.
- Pain: "Last visit the prescription was in English and the pharmacist couldn't read it."

See [docs/PRODUCT.md](PRODUCT.md) for the full persona catalog.

---

## 5. Functional Requirements

The v1 platform delivers 12 functional modules. Each is a tenant-scoped set of API resources, UI pages, and (where applicable) SHS messages.

### Core modules (Sprint 1–4 scope)

| # | Module | Why it's first |
| --- | --- | --- |
| M1 | Tenant & facility management | Foundation: nothing else works without a tenant |
| M2 | User management + RBAC | Every other module needs auth |
| M3 | Patient registry | Every clinical module references the patient |
| M4 | Outpatient visit + encounter | Core clinical workflow |
| M5 | Clinical observations (vitals, exam) | The simplest FHIR resource, proves the model |
| M6 | Pharmacy dispensing | Tangible value, billing hook |
| M7 | Laboratory ordering + results | Tangible value, FHIR DiagnosticReport |
| M8 | Billing + payments | Hospital sustainability |
| M9 | DGHS SHS publisher | Regulatory compliance |
| M10 | Audit log + reports | Trust and accountability |
| M11 | Localization (Bangla/English) | Cross-cutting |
| M12 | Offline sync | Cross-cutting |

### Module lifecycle

Each module moves through three labels:

- **EXPERIMENTAL** — sandbox only, schema may change, no SLA
- **PILOT** — single hospital, supervised, schema migrations supported
- **PRODUCTION** — DGHS-aligned, audited, sign-off issue required

A module cannot move to PRODUCTION without:
1. End-to-end tests passing on the latest release branch
2. Tenant-isolation tests passing
3. A clinician sign-off issue
4. A security review
5. A documented rollback plan

See [docs/CLINICAL_WORKFLOWS.md](CLINICAL_WORKFLOWS.md) for the full lifecycle and [docs/SPRINT_1.md](SPRINT_1.md) for the current backlog.

---

## 6. Non-Functional Requirements

### Performance
- API p95 latency < 300 ms for any read endpoint (local datacenter, single tenant).
- API p95 latency < 800 ms for any write endpoint (excluding async SHS publish).
- Web LCP < 2.5s on a 4G mobile connection from Bangladesh.
- Web TTI < 5s on a 4-year-old mid-range Android phone.
- Search (patient lookup) returns within 500 ms for a 100k-patient tenant.

### Availability
- Single hospital on-prem: 99.5% during working hours (07:00–22:00 local).
- Cloud staging: 99.0% (it is staging).
- Multi-tenant cloud: 99.9%.
- Offline tolerance: client must keep working for 8 hours without internet, sync within 24 hours.

### Security
- All PHI encrypted at rest (PostgreSQL TDE or volume encryption).
- All PHI encrypted in transit (TLS 1.2+).
- Access tokens 15-minute lifetime; refresh tokens 7-day rolling.
- Audit log write must succeed before the PHI write returns to the user.
- Tenant isolation enforced by PostgreSQL RLS, tested in CI.

### Scalability
- Single PostgreSQL instance handles up to 50 hospitals and 5M patient records.
- Read replicas for reporting workloads.
- Storage: 10 GB per hospital per year baseline; configurable.

### Maintainability
- 80% unit test coverage for business logic in `services/api`.
- 100% integration test coverage for any API endpoint touching PHI.
- Zero open CVEs in production dependencies at release time.

### Internationalization
- Two locales: `en`, `bn`. Adding a third locale must not require code changes.
- Date/number/currency formats driven by ICU; no hand-rolled formatters.

### Accessibility
- WCAG 2.1 AA target for all v1 web pages.
- Keyboard navigation on every page.
- Screen-reader labels on every form field.

See [docs/SECURITY.md](SECURITY.md) for the full security NFRs.

---

## 7. System Architecture

### High-level diagram

```
┌───────────────────────────────────────────────────────────────────┐
│                          Clients                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │  Web (Next)  │  │ Mobile (Flt) │  │  Kiosk (Tw)  │           │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘           │
└─────────┼──────────────────┼──────────────────┼────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                 API Gateway (NestJS, services/api)               │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌────────────┐│
│  │ Auth & OIDC │ │ Tenant res. │ │  RBAC guard │ │ FHIR facade││
│  └─────┬───────┘ └─────┬───────┘ └─────┬───────┘ └─────┬──────┘│
│        └───────────────┴───────────────┴───────────────┘      │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
         ┌────────────────────────┼────────────────────┐
         ▼                        ▼                    ▼
┌────────────────┐   ┌──────────────────┐  ┌──────────────────┐
│ PostgreSQL 15  │   │  Audit log store  │  │  SHS outbox       │
│ (tenant-scoped │   │ (append-only)     │  │ (async publisher) │
│   RLS tables)  │   │                   │  │                   │
└────────────────┘   └──────────────────┘  └─────────┬─────────┘
                                                       │
                                                       ▼
                                              ┌─────────────────┐
                                              │  DGHS SHS       │
                                              │  (Bangladesh)   │
                                              └─────────────────┘
```

### Design principles

- **One API process per deployment** — horizontal scale comes from statelessness; the database is the source of truth.
- **Tenant resolved at request entry** — every request is annotated with `tenant_id` before reaching the controller.
- **RLS is the tenant boundary** — the application never trusts itself to filter by tenant; PostgreSQL enforces it.
- **Audit log is append-only and synchronous** — PHI write returns to the user only after the audit row is committed.
- **SHS is async** — DGHS submission never blocks a user request; an outbox publishes after the local commit.
- **Offline is first-class** — the API exposes conflict-tolerant sync endpoints; clients sync, not just call.

### Boundaries

- Web never talks to PostgreSQL directly.
- API never trusts a tenant_id from the client; it derives it from the authenticated user or the resolved hostname.
- Audit log table is in the same database as PHI, in its own schema, with its own RLS policy.
- SHS outbox is in the same database, drained by a background worker.

See [docs/ARCHITECTURE.md](ARCHITECTURE.md) for the deep dive.

---

## 8. Technology Stack

### Decisions

| Layer | Choice | Why |
| --- | --- | --- |
| Web framework | Next.js 14 (App Router, RSC) | SSR + RSC, ecosystem, route-level code splitting |
| Mobile framework | Flutter (deferred to Sprint 5+) | Bangla rendering, offline, single codebase iOS/Android |
| Desktop (kiosk) | Tauri or Electron (deferred) | Reception kiosk; lightweight |
| Backend framework | NestJS 10 | Modular DI, OpenAPI-first, guards, pipes |
| ORM / query builder | Kysely (SQL builder) + raw migrations | No magic; RLS-friendly; SQL-first |
| Database | PostgreSQL 15 | RLS, JSONB, partitions, mature ops |
| Cache | Redis 7 (deferred to Sprint 3+) | Sessions, rate limits; not required for Sprint 1 |
| Auth | OIDC self-hosted (NestJS module) + JWT | Avoid external IdP for on-prem; OIDC for future federation |
| Search | PostgreSQL `pg_trgm` + `pg_bigm` (Sprint 1) | Bangla trigram search; defer OpenSearch |
| FHIR | Custom lightweight FHIR library (packages/fhir) | HAPI is Java; we need TypeScript FHIR types + validators |
| i18n | i18next + ICU MessageFormat | Bangla numerals, plural rules |
| Validation | Zod | TS-friendly, infer types from schemas |
| API docs | OpenAPI 3.1, generated by NestJS Swagger | Single source of truth |
| Test | Vitest (unit), NestJS e2e (integration), Playwright (web e2e) | Fast, JS-native |
| Monorepo | pnpm workspaces | Native, fast, simple |
| CI | GitHub Actions | Free for public repos |
| Containers | Docker + Docker Compose | Ubiquitous |
| Observability | OpenTelemetry, Sentry (errors) | Vendor-neutral |

### Why not…

- **Prisma?** It generates queries that bypass RLS; Kysely lets us write SQL that the database enforces.
- **MongoDB?** FHIR resources map naturally to relational + JSONB; we lose RLS without a lot of work.
- **GraphQL?** Adds a layer; REST + OpenAPI is sufficient and standard for healthcare.
- **Supabase?** Excellent product, but we want on-prem PostgreSQL without managed-service lock-in.
- **Keycloak?** Great OIDC, but Java; we keep the dependency surface smaller with a NestJS auth module.

See [docs/CODING_STANDARDS.md](CODING_STANDARDS.md) for the full rationale.

---

## 9. Data Model & FHIR Mapping

### Philosophy

FHIR R4 is the canonical data model. We do not invent a parallel "internal" model and translate to FHIR for export. The database schema is a FHIR-native relational projection — meaning each FHIR resource type has a corresponding table or set of tables, and a FHIR resource can be reconstructed from a row by composition.

This costs us a little in raw query simplicity; it buys us cheap FHIR import/export, low friction with SHS, and no "translation layer" bugs.

### Core tables (Sprint 1)

| Table | FHIR resource | Purpose |
| --- | --- | --- |
| `tenants` | (none — operational) | Hospital tenant root |
| `facilities` | `Location` (site) | Physical facilities belonging to a tenant |
| `departments` | `Location` (department) | Departments within a facility |
| `users` | `Practitioner` + `Person` | Auth user + clinical practitioner |
| `roles` | (none — operational) | RBAC role definitions |
| `role_assignments` | (none — operational) | User × role × scope (tenant/facility/department) |
| `patients` | `Patient` | Patient registry |
| `patient_identifiers` | `Patient.identifier` | NID, SHID, hospital MRN, phone, etc. |
| `encounters` | `Encounter` | Visits / admissions |
| `observations` | `Observation` | Vitals, exam findings |
| `audit_log` | (none — operational) | Append-only audit |
| `sync_outbox` | (none — operational) | SHS publisher outbox |

### FHIR mapping table

| FHIR resource | HealthGrid BD storage | Notes |
| --- | --- | --- |
| `Patient` | `patients` + `patient_identifiers` | Identifier partitioned for lookup speed |
| `Practitioner` | `users` (when role = clinical) | Non-clinical users are not Practitioners |
| `Encounter` | `encounters` | Status mapping: planned → arrived → in-progress → finished |
| `Observation` | `observations` | Code → LOINC; value[x] stored as JSONB |
| `Location` | `facilities` / `departments` | `type` distinguishes site vs department |
| `Organization` | `tenants` | The tenant IS the Organization |
| `AuditEvent` | `audit_log` | Audit-log entries are FHIR-compatible on export |

### Identifier strategy

- Patients: store multiple identifiers per patient (NID, SHID, hospital MRN, phone, passport).
- Lookup order: NID → SHID → phone → hospital MRN → name+DOB match (probabilistic).
- Identifier uniqueness is per (tenant, system, value), not globally.

See [docs/FHIR_MAPPING.md](FHIR_MAPPING.md) and [docs/DATABASE.md](DATABASE.md) for the full schema.

---

## 10. Multi-Tenancy & Tenant Isolation

### Model: shared database, shared schema, RLS partition

Every tenant-scoped table has a `tenant_id UUID NOT NULL` column with an index on it. PostgreSQL Row Level Security policies ensure a session can only ever see rows for the tenant that was set on the connection.

### Why not separate schemas or databases per tenant?

- **Separate databases** — operationally heavy, expensive at scale, makes cross-tenant reporting impossible.
- **Separate schemas** — better isolation but the migration tooling story is bad; 600 schemas × 200 tables = a lot of objects.
- **Shared schema + RLS** — one schema, one set of migrations, RLS policies enforce isolation. We get simpler ops, cheap reporting, and an isolation boundary the database itself guarantees.

### Tenant resolution

A request is resolved to a tenant by, in order:

1. **Hostname strategy** (default) — `sylhet-uho.healthgrid-bd.org` → tenant `sylhet-uho`.
2. **Header strategy** — `X-HealthGrid-Tenant: sylhet-uho` (dev/debug only).
3. **Subdomain strategy** — `sylhet-uho.app.healthgrid-bd.org` (cloud).

The resolved tenant ID is set on the PostgreSQL session via `SET LOCAL app.tenant_id = '<uuid>'` inside the request transaction. RLS policies use `current_setting('app.tenant_id')`.

### RLS policy template

```sql
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON patients
  FOR ALL
  USING (tenant_id = current_setting('app.tenant_id')::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant_id')::uuid);
```

### CI verification

The `tests/tenant-isolation` suite runs two concurrent sessions in different tenants and asserts no row can cross over. This test runs on every PR.

See [docs/DATABASE.md](DATABASE.md) § Multi-tenancy for the full policy set.

---

## 11. Security & Privacy

### Threat model

| Threat | Control |
| --- | --- |
| Cross-tenant data leak | RLS + tenant-isolation integration tests |
| PHI exfiltration by insider | Audit log + role-based export limits + export watermark |
| Token theft | Short-lived access tokens, refresh rotation, secure cookies |
| Privilege escalation | RBAC enforced in API and DB; role assignment is itself audited |
| Broken authentication | OIDC flows, bcrypt-12 passwords, lockout after 5 attempts |
| Vulnerable dependencies | Dependabot + `pnpm audit` in CI |
| Injection | Kysely parameterized queries everywhere; no string concatenation |
| Insecure deserialization | No `eval`; JSON.parse only on validated payloads |
| Audit log tampering | Append-only, WORM-style storage; hash-chained rows |
| Data loss | WAL archiving, daily snapshots, tested restore drill quarterly |

### Privacy principles

1. **Minimum necessary.** Each role sees the minimum data necessary.
2. **Patient consent captured per purpose.** Registration, treatment, billing, SHS submission — each is a separate consent flag.
3. **Right to access.** A patient can request their record; hospital has 30 days.
4. **Right to correction.** Patient can request correction; original is preserved as audit history.
5. **Data residency.** On-prem deployments keep all PHI on-prem; only aggregate metrics leave.

### Compliance alignment

- Bangladesh Data Protection Act (draft, 2025) — assumed in effect; we will adopt final rules when passed.
- DGHS SHS data sharing guidelines.
- ISO 27001 controls as a self-assessment baseline.
- HIPAA-style minimum-necessary as a design pattern (not legally binding in BD, but useful).

See [docs/SECURITY.md](SECURITY.md) for the full policy.

---

## 12. Authentication & Authorization

### Authentication flows

- **Web user** — username/password → access token (15 min) + refresh token (7 days, rotating) in HttpOnly secure cookie.
- **Mobile user** — same, with refresh token in platform-secure storage.
- **Service-to-service** — short-lived JWT signed with a service account key.
- **DGHS inbound** — mTLS + signed SHS messages (where DGHS supports).

### OIDC

We self-host an OIDC provider as a NestJS module in `services/api`. Endpoints:

- `/.well-known/openid-configuration`
- `/auth/authorize` (authorization code + PKCE)
- `/auth/token`
- `/auth/userinfo`
- `/auth/revoke`
- `/auth/jwks`

We do this so that on-prem hospitals without external internet access can still authenticate users. In the cloud, the same OIDC server can act as an IdP for other hospitals' systems.

### RBAC

Roles are defined per tenant. The default role catalog:

| Role | Permissions summary |
| --- | --- |
| `super-admin` | All operations across all facilities in tenant |
| `hospital-admin` | Manage users, facilities, departments, billing configuration |
| `doctor` | Read/write clinical data, prescribe, order tests |
| `nurse` | Read clinical, write observations, register patients |
| `pharmacist` | Dispense, manage inventory |
| `lab-tech` | Receive orders, publish results |
| `billing-clerk` | Invoices, payments, refunds |
| `receptionist` | Patient registration, appointment scheduling |
| `auditor` | Read audit log, no PHI writes |
| `patient` (self-service portal, deferred) | Read own record |

Role assignments are scoped: a user can be `doctor` at facility A but not at facility B. Scope is `(tenant, facility, department)`.

### Password policy

- Minimum 10 characters, no complexity theatre.
- bcrypt cost 12.
- 5 failed attempts → 15 min lockout (per user, per tenant).
- 2FA optional (TOTP), required for admin roles.

See [docs/SECURITY.md](SECURITY.md) § AuthN/AuthZ for the full design.

---

## 13. Localization (Bangla + English)

### Locales

- `en` — English (fallback)
- `bn` — Bangla (Bangladesh)

Adding a third locale must not require code changes; only string files.

### What gets localized

- All UI strings (web and mobile).
- All enum display names (e.g., encounter status, gender).
- Dates: Bangla uses `DD/MM/YYYY` with Bangla numerals (৩০/০৫/২০২৬).
- Numbers: Bangla uses `১২৩৪.৫৬` style; currency uses `৳` symbol with Bangla numerals.
- Names: search supports both scripts; storage preserves the original script.

### What does NOT get localized

- FHIR resource JSON (uses standard FHIR codes).
- Internal identifiers (NID, MRN).
- LOINC / SNOMED / ICD-10 codes.
- Audit log technical entries.

### Translation workflow

1. Developer adds string with `t('patient.register.title')`.
2. `pnpm i18n:extract` pulls strings into `packages/contracts/src/locales/en/translation.json`.
3. Bangla translation goes into `packages/contracts/src/locales/bn/translation.json`.
4. Native Bangla speaker reviews.
5. Missing-key tests in CI prevent merging with untranslated strings.

### Number / date formatting

- Always use ICU via `Intl.NumberFormat('bn-BD')`, `Intl.DateTimeFormat('bn-BD')`.
- Never hand-roll Bangla numeral conversion.
- ICU on Node 20+ supports `bn-BD` out of the box.

See [docs/LOCALIZATION.md](LOCALIZATION.md) for the full guide.

---

## 14. DGHS Integration

### What DGHS SHS is

The Shared Health Service (SHS) is the Directorate General of Health Services' facility-level health information exchange. Hospitals publish structured messages; DGHS and other authorised subscribers consume them.

### What we publish

| SHS message | Trigger |
| --- | --- |
| Patient registered / updated | After patient registry write commits |
| Encounter opened / closed | After encounter status change commits |
| Observation published | After observation write commits |
| DiagnosticReport published | After lab result publish commits |
| Medication dispensed | After dispensing event commits |
| Monthly aggregate report | Scheduled job on the 1st of the month |

### How we publish

We use a **transactional outbox** pattern:

1. The API writes the FHIR resource and the outbox row in the same transaction.
2. A background worker (`services/api/src/shs/publisher.ts`) drains the outbox.
3. On success, the outbox row is marked published; on failure, it retries with exponential backoff (max 24 hours).
4. After 24 hours, the row is marked `failed` and an operator alert fires.

DGHS submission never blocks a user-facing write. If DGHS is unreachable, the local hospital keeps working.

### Authentication

- OAuth2 client credentials with mTLS where DGHS supports.
- Sandbox credentials live in `.env` (not committed); production credentials live in the on-prem server's secrets store.

### Sandboxing

DGHS provides a sandbox. HealthGrid BD ships with sandbox as the default; production submission requires an explicit config change (`DGHS_ENV=production`).

See [docs/DGHS_INTEGRATION.md](DGHS_INTEGRATION.md) for the full spec.

---

## 15. Hybrid Deployment Strategy

### Two deployment shapes

1. **Cloud staging / small hospitals** — managed Kubernetes or Docker Swarm on a Bangladeshi cloud (e.g., local AWS region, BDIX-connected DC). Multi-tenant, RLS-enforced.
2. **On-prem for large hospitals / offline-required sites** — single Docker Compose on a hospital server, single-tenant, PostgreSQL on the same host, nightly backup to off-site.

### Why hybrid

- Small hospitals cannot afford on-prem hardware or on-call ops. Cloud (subsidised or free for public hospitals) gives them a working system.
- Large hospitals cannot tolerate the latency or the data-residency risk of public cloud for PHI. On-prem with local backup keeps them in control.
- Rural hospitals need offline tolerance. On-prem gives them that for free; cloud requires a sync client.

### Hardware reference

#### Cloud staging (small hospitals)
- 1× API server: 4 vCPU / 8 GB RAM / 80 GB SSD
- 1× PostgreSQL primary: 4 vCPU / 16 GB RAM / 200 GB SSD
- 1× PostgreSQL replica: 4 vCPU / 16 GB RAM / 200 GB SSD (optional, for reporting)

#### On-prem single hospital (~500 beds)
- 1× server: 8 vCPU / 32 GB RAM / 1 TB SSD, RAID-1
- UPS, generator-backed
- Local backup to NAS + nightly off-site to cold storage

#### Developer laptop (the founder's reality)
- 4GB / i3-8130U — only Web + API + Postgres run; mobile and heavy Docker are deferred to the cloud staging host.

### CI/CD

- GitHub Actions: lint → typecheck → unit → integration → tenant-isolation → build images → push to GHCR → tag release.
- Cloud: Argo CD watches the GHCR tag, deploys to staging.
- On-prem: a pull-based agent (or human-run script) pulls the new image, runs migrations, restarts.

### Backup

- WAL archiving to S3-compatible storage every 5 minutes.
- Daily full snapshot to cold storage.
- Restore drill quarterly; documented runbook.

See [docs/DEPLOYMENT.md](DEPLOYMENT.md) for the full topology and runbooks.

---

## 16. Clinical Workflows & Safety

### Lifecycle labels

| Label | Where it can run | Sign-off required |
| --- | --- | --- |
| EXPERIMENTAL | Sandbox only | Maintainer |
| PILOT | Single hospital, supervised | Maintainer + clinician |
| PRODUCTION | Any tenant | Maintainer + clinician + security + sign-off issue |

A module cannot skip a label. EXPERIMENTAL → PILOT requires a documented test plan and clinician sign-off. PILOT → PRODUCTION requires a retrospective, an audit-log review, and a rollback drill.

### Clinical workflows in scope for v1

1. **Outpatient visit** — register → vitals → consult → order tests → dispense → close encounter.
2. **Emergency admission** — register (or lookup) → triage → consult → admit or discharge.
3. **Lab order → result** — order → sample → result → publish.
4. **Pharmacy dispense** — prescription → stock check → dispense → record.
5. **Billing** — encounter items → invoice → payment → receipt.

### Safety design rules

1. Every clinical write produces an audit-log entry before the user sees success.
2. Every clinical write is idempotent (client-generated idempotency key).
3. Every clinical read by a user is logged with the user, the patient, and the resource accessed.
4. Deletes are soft; the row is marked `deleted_at` and never returned to normal queries.
5. A prescription cannot be dispensed without a clinician's electronic signature.
6. A lab result cannot be published without the lab-tech's identity and the lab device's identifier.

### Rollback

- Schema migrations are tested forward and backward on every PR.
- Data migrations are paired with a documented reverse migration.
- A failed PILOT is recoverable: backup from the night before is always restorable, and the post-mortem is required reading.

See [docs/CLINICAL_WORKFLOWS.md](CLINICAL_WORKFLOWS.md) for the full workflow specifications.

---

## 17. Development Roadmap & Sprints

### Roadmap (2026)

| Quarter | Theme | Modules reaching PRODUCTION |
| --- | --- | --- |
| Q1 (Jan–Mar) | Platform foundation | M1, M2, M3 (tenant, users, patients) — Sprint 1 & 2 |
| Q2 (Apr–Jun) | Clinical core | M4, M5 (encounter, observations) — Sprint 3 & 4 |
| Q3 (Jul–Sep) | Lab + pharmacy | M6, M7 (pharmacy, lab) — Sprint 5 & 6 |
| Q4 (Oct–Dec) | Billing + DGHS + reporting | M8, M9, M10 (billing, SHS, audit) — Sprint 7 & 8 |

### Sprint cadence

- 2-week sprints.
- Sprint planning on the first day; demo on the last day.
- Each sprint ships a runnable increment — even if just a demo.
- Each sprint ends with a release tag (e.g., `v0.1.0`, `v0.2.0`).

### Sprint 1 — Platform Foundation (current)

Goal: a developer can clone, install, run web + api + postgres locally, register a tenant, log in as admin, and create a facility.

10 tasks — see [docs/SPRINT_1.md](SPRINT_1.md) for the full checklist.

### Sprint 2 — Patient & user registry

Goal: a hospital admin can register users and patients in Bangla and English, search by NID/phone/name, and the system prevents duplicate patients within a tenant.

### Sprint 3 — Encounter & vitals

Goal: a nurse can open an outpatient encounter, capture vitals, and a doctor can see the chart.

### Sprint 4 — Observations & FHIR export

Goal: observations are stored as FHIR resources, exported as a FHIR Bundle, imported back without loss.

### Sprint 5 — Pharmacy

Goal: a pharmacist can dispense from a prescription and the inventory decrements.

### Sprint 6 — Lab

Goal: a lab-tech can receive an order, publish a result, and the doctor sees it in the chart.

### Sprint 7 — Billing

Goal: a billing clerk can invoice an encounter, take a payment, and refund.

### Sprint 8 — DGHS + reporting

Goal: SHS messages flow to the DGHS sandbox; monthly aggregate report generates.

See [docs/SPRINT_1.md](SPRINT_1.md) for the current sprint detail.

---

## 18. KPIs, Metrics & Observability

### Product KPIs

| KPI | Target (Q4 2026) | Why |
| --- | --- | --- |
| Hospitals onboarded | 5 production tenants, 20 pilot | Adoption |
| Patients registered | 1M cumulative | Scale |
| Encounters per day | 50k | Usage |
| DGHS SHS messages / day | 100k | Compliance |
| API p95 latency | < 300 ms | Performance |
| Web LCP | < 2.5 s | UX |
| Tenant-isolation test pass rate | 100% | Safety |
| Audit log write success rate | 100% | Compliance |
| Mean time to recover (MTTR) | < 1 hour | Ops |

### Observability stack

- **Metrics** — OpenTelemetry SDK → OTLP → Prometheus → Grafana (cloud); on-prem ships via OTLP to the central collector or runs a local Prometheus.
- **Logs** — structured JSON (pino) → Loki (cloud) / file + vector (on-prem).
- **Traces** — OTLP → Jaeger (cloud) / file (on-prem).
- **Errors** — Sentry (cloud only).
- **Health checks** — `/healthz`, `/readyz` exposed by API.

### SLOs

| SLO | Target | Window |
| --- | --- | --- |
| API availability | 99.9% | 30 days |
| API p95 latency | < 300 ms | 30 days |
| Audit log durability | 100% | 30 days |
| SHS publish success rate | 99% (24h window) | 7 days |

### Dashboards

- **Hospital ops** — bed occupancy, encounters today, top diagnoses, billing.
- **Platform ops** — API latency, error rate, tenant-isolation test status, SHS publish queue depth.
- **Clinical safety** — audit-log write failures, soft-delete events, failed clinical writes.

---

## Appendix A — Glossary

| Term | Meaning |
| --- | --- |
| DGHS | Directorate General of Health Services (Bangladesh) |
| SHS | Shared Health Service (DGHS HIE) |
| FHIR | Fast Healthcare Interoperability Resources (HL7 standard) |
| RLS | Row Level Security (PostgreSQL feature) |
| OIDC | OpenID Connect (auth layer on OAuth2) |
| RBAC | Role-Based Access Control |
| NID | National ID (Bangladesh) |
| SHID | Smart Health ID (Bangladesh, where issued) |
| MRN | Medical Record Number (hospital-internal) |
| UHC | Upazila Health Complex |
| MCH | Medical College Hospital |
| PHI | Protected Health Information |
| UHI | Unique Health ID (DGHS program) |

## Appendix B — References

- HL7 FHIR R4 — https://hl7.org/fhir/R4/
- DGHS Bangladesh — https://dghs.gov.bd
- OpenMRS — https://openmrs.org
- Bahmni — https://www.bahmni.org
- HAPI FHIR — https://hapifhir.io
- PostgreSQL RLS — https://www.postgresql.org/docs/current/ddl-rowsecurity.html
- OWASP ASVS — https://owasp.org/www-project-application-security-verification-standard/

## Appendix C — Open questions

- [ ] Does DGHS SHS support FHIR R4 natively, or only a custom JSON schema? (Sprint 3 — research)
- [ ] What is the official NID verification API? (Sprint 2 — research)
- [ ] Will the Bangladesh Data Protection Act 2025 affect cross-border telemetry? (Sprint 4 — legal review)
- [ ] Should the patient self-service portal be v1 or v2? (Post-v1 — product)

---

*End of PROJECT_PLAN.md. File issues for any section that needs clarification — this is a living document.*
