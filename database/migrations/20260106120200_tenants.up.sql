-- 20260106120200_tenants.up.sql
CREATE TABLE public.tenants (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code         TEXT NOT NULL UNIQUE,
  name         TEXT NOT NULL,
  name_bn      TEXT,
  status       TEXT NOT NULL DEFAULT 'active'
                CHECK (status IN ('active','suspended','archived')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at   TIMESTAMPTZ
);

CREATE INDEX idx_tenants_status ON public.tenants(status) WHERE deleted_at IS NULL;
