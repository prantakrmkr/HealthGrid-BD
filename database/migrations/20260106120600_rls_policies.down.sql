-- 20260106120600_rls_policies.down.sql
DROP POLICY IF EXISTS audit_tenant_select       ON audit.log;
DROP POLICY IF EXISTS tenants_role_assignments ON public.role_assignments;
DROP POLICY IF EXISTS tenants_roles            ON public.roles;
DROP POLICY IF EXISTS tenants_users             ON public.users;
DROP POLICY IF EXISTS tenants_departments       ON public.departments;
DROP POLICY IF EXISTS tenants_facilities        ON public.facilities;

DROP FUNCTION IF EXISTS public.current_tenant_id();

ALTER TABLE audit.log              NO FORCE ROW LEVEL SECURITY;
ALTER TABLE audit.log              DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_assignments NO FORCE ROW LEVEL SECURITY;
ALTER TABLE public.role_assignments DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles           NO FORCE ROW LEVEL SECURITY;
ALTER TABLE public.roles           DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.users          NO FORCE ROW LEVEL SECURITY;
ALTER TABLE public.users          DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments    NO FORCE ROW LEVEL SECURITY;
ALTER TABLE public.departments    DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities     NO FORCE ROW LEVEL SECURITY;
ALTER TABLE public.facilities     DISABLE ROW LEVEL SECURITY;
