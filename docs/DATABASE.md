# HealthGrid BD — Database

See [PROJECT_PLAN.md § 9](PROJECT_PLAN.md#9-data-model--fhir-mapping) and [§ 10](PROJECT_PLAN.md#10-multi-tenancy--tenant-isolation) for the high-level summary. This document is the deep dive.

---

## 1. Engine & version

- PostgreSQL **15** or later.
- Required extensions: `pgcrypto`, `uuid-ossp`, `pg_trgm`, `pg_bigm`, `btree_gin`.
- Encoding: UTF-8; collation `en_US.UTF-8` (Bangla sorts correctly under ICU).

---

## 2. Naming conventions

- Tables: `snake_case`, plural (`patients`, `audit_log`).
- Columns: `snake_case` (`tenant_id`, `created_at`).
- Primary keys: `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`.
- Foreign keys: `<singular>_id` (`tenant_id`, `facility_id`).
- Timestamps: `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `deleted_at TIMESTAMPTZ` (nullable).
- Indexes: `idx_<table>_<columns>` (e.g., `idx_patients_tenant_phone`).
- Foreign-key constraints: `fk_<table>_<column>`.

---

## 3. Schemas

- `public` — operational tables (tenants, facilities, users, roles, audit, outbox).
- `clinical` — FHIR-clinical tables (patients, encounters, observations).
- `audit` — append-only audit log.

---

## 4. Multi-tenancy

### Pattern

Every tenant-scoped table has:

```sql
tenant_id UUID NOT NULL REFERENCES public.tenants(id),
```

with an index on `(tenant_id, <other lookups>)`.

### RLS policy template

```sql
ALTER TABLE clinical.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical.patients FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON clinical.patients
  FOR ALL
  USING (tenant_id = current_setting('app.tenant_id')::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant_id')::uuid);
```

### Session variable

The API sets `app.tenant_id` on the connection inside every request transaction:

```sql
SET LOCAL app.tenant_id = '<uuid>';
```

### Bootstrap tenant

A bootstrap tenant is seeded in `database/seeds/0001-bootstrap-tenant.sql`:

```sql
INSERT INTO public.tenants (id, code, name, status)
VALUES ('00000000-0000-0000-0000-000000000000', 'bootstrap', 'Bootstrap Tenant', 'active')
ON CONFLICT (id) DO NOTHING;
```

This tenant owns the super-admin user used to provision other tenants.

---

## 5. Schema (Sprint 1)

```sql
-- tenants -------------------------------------------------------
CREATE TABLE public.tenants (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code         TEXT NOT NULL UNIQUE,
  name         TEXT NOT NULL,
  name_bn      TEXT,
  status       TEXT NOT NULL DEFAULT 'active',  -- active | suspended | archived
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at   TIMESTAMPTZ
);

-- facilities -----------------------------------------------------
CREATE TABLE public.facilities (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID NOT NULL REFERENCES public.tenants(id),
  code         TEXT NOT NULL,
  name         TEXT NOT NULL,
  name_bn      TEXT,
  type         TEXT NOT NULL,                  -- UHC | DH | MCH | clinic | diagnostic
  address      JSONB,
  phone        TEXT,
  status       TEXT NOT NULL DEFAULT 'active',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at   TIMESTAMPTZ,
  UNIQUE (tenant_id, code)
);

-- departments ----------------------------------------------------
CREATE TABLE public.departments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID NOT NULL REFERENCES public.tenants(id),
  facility_id   UUID NOT NULL REFERENCES public.facilities(id),
  code          TEXT NOT NULL,
  name          TEXT NOT NULL,
  name_bn       TEXT,
  type          TEXT NOT NULL,                  -- OPD | IPD | ER | ICU | LAB | PHARMACY
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at    TIMESTAMPTZ,
  UNIQUE (tenant_id, facility_id, code)
);

-- users ---------------------------------------------------------
CREATE TABLE public.users (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES public.tenants(id),
  email            CITEXT NOT NULL,
  password_hash    TEXT NOT NULL,
  full_name        TEXT NOT NULL,
  full_name_bn     TEXT,
  status           TEXT NOT NULL DEFAULT 'active',
  failed_attempts  INT NOT NULL DEFAULT 0,
  locked_until     TIMESTAMPTZ,
  last_login_at    TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at       TIMESTAMPTZ,
  UNIQUE (tenant_id, email)
);

-- roles ----------------------------------------------------------
CREATE TABLE public.roles (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID NOT NULL REFERENCES public.tenants(id),
  code         TEXT NOT NULL,                   -- super-admin | hospital-admin | doctor | ...
  name         TEXT NOT NULL,
  description  TEXT,
  is_system    BOOLEAN NOT NULL DEFAULT false,  -- system roles can't be deleted
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, code)
);

-- role assignments ----------------------------------------------
CREATE TABLE public.role_assignments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID NOT NULL REFERENCES public.tenants(id),
  user_id       UUID NOT NULL REFERENCES public.users(id),
  role_id       UUID NOT NULL REFERENCES public.roles(id),
  scope_type    TEXT NOT NULL,                  -- tenant | facility | department
  scope_id      UUID,                           -- null when scope_type = tenant
  granted_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  granted_by    UUID REFERENCES public.users(id),
  revoked_at    TIMESTAMPTZ,
  UNIQUE (tenant_id, user_id, role_id, scope_type, scope_id)
);

-- audit log (append-only, hash-chained) -------------------------
CREATE TABLE audit.log (
  id            BIGSERIAL PRIMARY KEY,
  tenant_id    UUID NOT NULL,
  user_id       UUID,
  action        TEXT NOT NULL,                  -- create | read | update | delete | login | ...
  resource_type TEXT NOT NULL,
  resource_id   UUID,
  payload       JSONB,
  prev_hash     BYTEA,
  self_hash     BYTEA NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS on audit.log: only auditor can SELECT, only service role can INSERT
ALTER TABLE audit.log ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit.log FORCE ROW LEVEL SECURITY;

CREATE POLICY audit_tenant ON audit.log
  FOR SELECT
  USING (tenant_id = current_setting('app.tenant_id')::uuid);
```

Full DDL lives in `database/migrations/` and is the source of truth.

---

## 6. Indexes

```sql
CREATE INDEX idx_facilities_tenant  ON public.facilities(tenant_id);
CREATE INDEX idx_departments_tenant  ON public.departments(tenant_id);
CREATE INDEX idx_users_tenant_email  ON public.users(tenant_id, email);
CREATE INDEX idx_roles_tenant_code   ON public.roles(tenant_id, code);
CREATE INDEX idx_audit_tenant_time   ON audit.log(tenant_id, created_at DESC);
```

---

## 7. Migrations

- Tool: `kysely-migrator` (CLI).
- Directory: `database/migrations/`.
- Each migration: `YYYYMMDDHHMMSS_name.up.sql` + `YYYYMMDDHHMMSS_name.down.sql`.
- Forward and backward tested in CI on every PR.

---

## 8. Seeds

- `database/seeds/0001-bootstrap-tenant.sql` — bootstrap tenant + super-admin user.
- `database/seeds/0002-system-roles.sql` — default role catalog.
- `database/seeds/0003-demo-facility.sql` — one demo UHC with two departments (dev only).

---

## 9. Backup & restore

- WAL archiving to S3-compatible storage every 5 minutes.
- Daily full snapshot.
- Restore drill quarterly; runbook in `infrastructure/backup/RESTORE.md`.
