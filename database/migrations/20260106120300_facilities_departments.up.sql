-- 20260106120300_facilities_departments.up.sql
CREATE TABLE public.facilities (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID NOT NULL REFERENCES public.tenants(id),
  code         TEXT NOT NULL,
  name         TEXT NOT NULL,
  name_bn      TEXT,
  type         TEXT NOT NULL
                CHECK (type IN ('UHC','DH','MCH','clinic','diagnostic')),
  address      JSONB,
  phone        TEXT,
  status       TEXT NOT NULL DEFAULT 'active'
                CHECK (status IN ('active','inactive')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at   TIMESTAMPTZ,
  UNIQUE (tenant_id, code)
);

CREATE TABLE public.departments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID NOT NULL REFERENCES public.tenants(id),
  facility_id   UUID NOT NULL REFERENCES public.facilities(id),
  code          TEXT NOT NULL,
  name          TEXT NOT NULL,
  name_bn       TEXT,
  type          TEXT NOT NULL
                CHECK (type IN ('OPD','IPD','ER','ICU','LAB','PHARMACY')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at   TIMESTAMPTZ,
  UNIQUE (tenant_id, facility_id, code)
);

CREATE INDEX idx_facilities_tenant  ON public.facilities(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_departments_tenant  ON public.departments(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_departments_facility ON public.departments(facility_id) WHERE deleted_at IS NULL;
