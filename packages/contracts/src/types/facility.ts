import { z } from 'zod';

export const FacilityType = z.enum(['UHC', 'DH', 'MCH', 'clinic', 'diagnostic']);
export type FacilityType = z.infer<typeof FacilityType>;

export const Facility = z.object({
  id: z.string().uuid(),
  tenant_id: z.string().uuid(),
  code: z.string(),
  name: z.string(),
  name_bn: z.string().nullable().optional(),
  type: FacilityType,
  address: z.record(z.any()).nullable().optional(),
  phone: z.string().nullable().optional(),
  status: z.enum(['active', 'inactive']),
});
export type Facility = z.infer<typeof Facility>;

export const Department = z.object({
  id: z.string().uuid(),
  tenant_id: z.string().uuid(),
  facility_id: z.string().uuid(),
  code: z.string(),
  name: z.string(),
  name_bn: z.string().nullable().optional(),
  type: z.enum(['OPD', 'IPD', 'ER', 'ICU', 'LAB', 'PHARMACY']),
});
export type Department = z.infer<typeof Department>;
