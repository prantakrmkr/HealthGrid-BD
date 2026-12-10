-- 20260106120700_bootstrap_tenant.up.sql
-- Bootstrap tenant owns the super-admin used to provision other tenants.
INSERT INTO public.tenants (id, code, name, status)
VALUES ('00000000-0000-0000-0000-000000000000', 'bootstrap', 'Bootstrap Tenant', 'active')
ON CONFLICT (id) DO NOTHING;
