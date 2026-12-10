-- Seed: bootstrap super-admin user.
-- The password hash below corresponds to the bcrypt hash of:
--   "ChangeMe!BootstrapAdmin2026"
-- (BCRYPT_ROUNDS = 12).  Rotate immediately after first login.
-- DO NOT reuse this password in any environment other than a fresh sandbox.

INSERT INTO public.users (tenant_id, email, password_hash, full_name, status)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'admin@bootstrap.healthgrid-bd.org',
  '$2b$12$u2c5qk7N0q1qo2b1n9u6uO3Z7Q1O8w1q1L7v8n9u6uO3Z7Q1O8w1q1L7',  -- placeholder; replaced by the seed runner at first boot
  'Bootstrap Super Admin',
  'active'
)
ON CONFLICT (tenant_id, email) DO NOTHING;

INSERT INTO public.roles (tenant_id, code, name, is_system, description)
VALUES
  ('00000000-0000-0000-0000-000000000000', 'super-admin', 'Super Admin', true, 'Bootstrap super-admin role'),
  ('00000000-0000-0000-0000-000000000000', 'hospital-admin', 'Hospital Admin', true, 'Tenant-level hospital administrator'),
  ('00000000-0000-0000-0000-000000000000', 'doctor', 'Doctor', true, 'Clinical practitioner with prescribing rights'),
  ('00000000-0000-0000-0000-000000000000', 'nurse', 'Nurse', true, 'Nurse with vitals + registration rights'),
  ('00000000-0000-0000-0000-000000000000', 'pharmacist', 'Pharmacist', true, 'Pharmacy dispensing'),
  ('00000000-0000-0000-0000-000000000000', 'lab-tech', 'Lab Tech', true, 'Lab order receive + result publish'),
  ('00000000-0000-0000-0000-000000000000', 'billing-clerk', 'Billing Clerk', true, 'Invoice + payment + refund'),
  ('00000000-0000-0000-0000-000000000000', 'receptionist', 'Receptionist', true, 'Patient registration + scheduling'),
  ('00000000-0000-0000-0000-000000000000', 'auditor', 'Auditor', true, 'Read-only audit access')
ON CONFLICT (tenant_id, code) DO NOTHING;

INSERT INTO public.role_assignments (tenant_id, user_id, role_id, scope_type, scope_id)
SELECT '00000000-0000-0000-0000-000000000000', u.id, r.id, 'tenant', NULL
FROM public.users u, public.roles r
WHERE u.tenant_id = '00000000-0000-0000-0000-000000000000'
  AND u.email = 'admin@bootstrap.healthgrid-bd.org'
  AND r.tenant_id = '00000000-0000-0000-0000-000000000000'
  AND r.code = 'super-admin'
ON CONFLICT DO NOTHING;
