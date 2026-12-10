import { z } from 'zod';

export const UserRole = z.enum([
  'super-admin',
  'hospital-admin',
  'doctor',
  'nurse',
  'pharmacist',
  'lab-tech',
  'billing-clerk',
  'receptionist',
  'auditor',
  'patient',
]);
export type UserRole = z.infer<typeof UserRole>;

export const UserStatus = z.enum(['active', 'locked', 'disabled']);
export type UserStatus = z.infer<typeof UserStatus>;

export const User = z.object({
  id: z.string().uuid(),
  tenant_id: z.string().uuid(),
  email: z.string().email(),
  full_name: z.string(),
  full_name_bn: z.string().nullable().optional(),
  status: UserStatus,
  last_login_at: z.string().nullable().optional(),
});
export type User = z.infer<typeof User>;

export const RoleAssignment = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  role_id: z.string().uuid(),
  scope_type: z.enum(['tenant', 'facility', 'department']),
  scope_id: z.string().uuid().nullable(),
  granted_at: z.string(),
  granted_by: z.string().uuid().nullable(),
  revoked_at: z.string().nullable(),
});
export type RoleAssignment = z.infer<typeof RoleAssignment>;
