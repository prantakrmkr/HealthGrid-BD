-- Seed: one demo facility with two departments.
-- Used by the local dev flow; not run in production.

SET LOCAL app.tenant_id = '00000000-0000-0000-0000-000000000000';

INSERT INTO public.facilities (tenant_id, code, name, name_bn, type, address, phone)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'demo-uhc',
  'Demo UHC',
  'ডেমো উপজেলা স্বাস্থ্য কমপ্লেক্স',
  'UHC',
  '{"line":"Zindabazar","city":"Sylhet","postcode":"3100","country":"Bangladesh"}'::jsonb,
  '+880821000000'
)
ON CONFLICT (tenant_id, code) DO NOTHING;

INSERT INTO public.departments (tenant_id, facility_id, code, name, name_bn, type)
SELECT '00000000-0000-0000-0000-000000000000', f.id, 'OPD-1', 'Outpatient Dept 1', 'বহিরাগম্য বিভাগ ১', 'OPD'
FROM public.facilities f
WHERE f.tenant_id = '00000000-0000-0000-0000-000000000000' AND f.code = 'demo-uhc'
ON CONFLICT DO NOTHING;

INSERT INTO public.departments (tenant_id, facility_id, code, name, name_bn, type)
SELECT '00000000-0000-0000-0000-000000000000', f.id, 'PHARM-1', 'Pharmacy', 'ফার্মেসি', 'PHARMACY'
FROM public.facilities f
WHERE f.tenant_id = '00000000-0000-0000-0000-000000000000' AND f.code = 'demo-uhc'
ON CONFLICT DO NOTHING;
