-- 20260106120400_users_roles.up.sql
-- Requires the citext extension for case-insensitive email.
CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE public.users (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES public.tenants(id),
  email            CITEXT NOT NULL,
  password_hash    TEXT NOT NULL,
  full_name        TEXT NOT NULL,
  full_name_bn     TEXT,
  status           TEXT NOT NULL DEFAULT 'active'
                   CHECK (status IN ('active','locked','disabled')),
  failed_attempts  INT NOT NULL DEFAULT 0,
  locked_until    TIMESTAMPTZ,
  last_login_at   TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at       TIMESTAMPTZ,
  UNIQUE (tenant_id, email)
);

CREATE TABLE public.roles (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID NOT NULL REFERENCES public.tenants(id),
  code         TEXT NOT NULL
                CHECK (code IN (
                  'super-admin','hospital-admin','doctor','nurse',
                  'pharmacist','lab-tech','billing-clerk',
                  'receptionist','auditor','patient'
                )),
  name         TEXT NOT NULL,
  description  TEXT,
  is_system    BOOLEAN NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, code)
);

CREATE TABLE public.role_assignments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID NOT NULL REFERENCES public.tenants(id),
  user_id       UUID NOT NULL REFERENCES public.users(id),
  role_id       UUID NOT NULL REFERENCES public.roles(id),
  scope_type    TEXT NOT NULL
                CHECK (scope_type IN ('tenant','facility','department')),
  scope_id      UUID,
  granted_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  granted_by    UUID REFERENCES public.users(id),
  revoked_at    TIMESTAMPTZ,
  CHECK ((scope_type = 'tenant'  AND scope_id IS NULL)
       OR (scope_type <> 'tenant' AND scope_id IS NOT NULL)),
  UNIQUE (tenant_id, user_id, role_id, scope_type, scope_id)
);

CREATE INDEX idx_users_tenant_email  ON public.users(tenant_id, email) WHERE deleted_at IS NULL;
CREATE INDEX idx_roles_tenant_code   ON public.roles(tenant_id, code);
CREATE INDEX idx_role_assignments_user ON public.role_assignments(user_id) WHERE revoked_at IS NULL;
