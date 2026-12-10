-- 20260106120600_rls_policies.up.sql
-- ──────────────────────────────────────────────────────────
-- Multi-tenant isolation via PostgreSQL Row Level Security.
-- The API sets `app.tenant_id` on the connection inside every
-- request transaction via `SET LOCAL app.tenant_id = '<uuid>'`.
-- ─────────────────────────────────────────────────────────

-- 1. Enable + force RLS on every tenant-scoped table.
ALTER TABLE public.facilities       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities       FORCE  ROW LEVEL SECURITY;
ALTER TABLE public.departments      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments      FORCE  ROW LEVEL SECURITY;
ALTER TABLE public.users            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users            FORCE  ROW LEVEL SECURITY;
ALTER TABLE public.roles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles            FORCE  ROW LEVEL SECURITY;
ALTER TABLE public.role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_assignments FORCE  ROW LEVEL SECURITY;
ALTER TABLE audit.log              ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit.log              FORCE  ROW LEVEL SECURITY;

-- 2. Helper: tenant-id reader. Returns NULL if the setting is missing.
CREATE OR REPLACE FUNCTION public.current_tenant_id()
RETURNS UUID
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid
$$;

-- 3. Tenant-scoped policies (USING for SELECT/UPDATE/DELETE, WITH CHECK for INSERT/UPDATE).
CREATE POLICY tenants_facilities  ON public.facilities
  FOR ALL
  USING  (tenant_id = public.current_tenant_id())
  WITH CHECK (tenant_id = public.current_tenant_id());

CREATE POLICY tenants_departments ON public.departments
  FOR ALL
  USING  (tenant_id = public.current_tenant_id())
  WITH CHECK (tenant_id = public.current_tenant_id());

CREATE POLICY tenants_users       ON public.users
  FOR ALL
  USING  (tenant_id = public.current_tenant_id())
  WITH CHECK (tenant_id = public.current_tenant_id());

CREATE POLICY tenants_roles       ON public.roles
  FOR ALL
  USING  (tenant_id = public.current_tenant_id())
  WITH CHECK (tenant_id = public.current_tenant_id());

CREATE POLICY tenants_role_assignments ON public.role_assignments
  FOR ALL
  USING  (tenant_id = public.current_tenant_id())
  WITH CHECK (tenant_id = public.current_tenant_id());

-- 4. Audit log: SELECT filtered by tenant; only the service role may INSERT.
CREATE POLICY audit_tenant_select ON audit.log
  FOR SELECT
  USING  (tenant_id = public.current_tenant_id());

-- Note: INSERTs bypass RLS via the API service role (BYPASSRLS) so the
-- API can write audit rows; the application enforces the audit payload.
