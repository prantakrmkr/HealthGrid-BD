# HealthGrid BD — Product Spec

See [PROJECT_PLAN.md § 4](PROJECT_PLAN.md#4-stakeholders--user-personas) for the high-level summary. This document is the deep dive.

---

## 1. Personas

### Persona A — Nurse Lata
- 32, UHC Sylhet, registers 40+ patients per shift.
- Bangla first; some English.
- Pain: English UI slows her; English addresses don't match what patients say.

### Persona B — Dr. Rahman
- 45, District Hospital; 60+ outpatients per day.
- 5 min per patient; needs chart in <2 s.
- Pain: slow chart loads make him skip the system.

### Persona C — IT Officer Kamal
- 28, MCH Dhaka; manages on-prem.
- Pain: vendor-lock and outages; needs system he can restart.

### Persona D — Hospital Director
- Needs occupancy, revenue, staff productivity, DGHS submission status.
- Pain: 5 dashboards, none agree.

### Persona E — Patient Anwar
- 60, rural; no smartphone.
- Wants prescription in Bangla; appointment in Bangla.
- Pain: English prescription unreadable at pharmacy.

### Persona F — Receptionist Sajid
- 25, UHC; books appointments, registers patients.
- Pain: same patient registered twice; can't find chart from last visit.

---

## 2. User journeys

### 2.1 First-time hospital onboarding (Director + Kamal)
1. Director signs up at `healthgrid-bd.org` → receives tenant code.
2. Kamal runs `docker compose up` on the hospital server.
3. Director logs in, creates facilities and departments.
4. Kamal creates user accounts for staff.
5. Director assigns roles (doctor, nurse, pharmacist, etc.).
6. First outpatient day: receptionist registers patients, doctor sees them.

### 2.2 Daily outpatient clinic
1. Reception: search by NID or phone; if found, reuse; else register.
2. Nurse: vitals capture (Bangla numerals).
3. Doctor: history, exam, observations, orders, prescription.
4. Pharmacy: dispense.
5. Billing: invoice, payment, receipt (Bangla + English).
6. Encounter closes; SHS outbox publishes.

### 2.3 Internet-down scenario
1. Reception, nurse, doctor, pharmacy all keep working on local DB.
2. Writes go to local DB + outbox.
3. When internet returns, outbox publishes to DGHS.
4. Conflicts (if a cloud record was edited concurrently) are flagged for clinician review.

---

## 3. Out of scope (v1)
- Patient self-service web portal (v2).
- Insurance claims clearinghouse (v2).
- AI-assisted diagnosis (research, v2+).
- Telemedicine video (pluggable, v2).
- National UHI integration (depends on DGHS rollout).

---

## 4. Naming

- Product name: **HealthGrid BD**.
- Repo: `HealthGrid-BD`.
- Domain: `healthgrid-bd.org` (placeholder).
- Tenant hostnames: `<tenant>.healthgrid-bd.org` (cloud) or `localhost` (on-prem).
