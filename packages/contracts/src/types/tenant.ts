import { z } from 'zod';

export const TenantStatus = z.enum(['active', 'suspended', 'archived']);
export type TenantStatus = z.infer<typeof TenantStatus>;

export const Tenant = z.object({
  id: z.string().uuid(),
  code: z.string(),
  name: z.string(),
  name_bn: z.string().nullable().optional(),
  status: TenantStatus,
  created_at: z.string(),
  updated_at: z.string(),
});
export type Tenant = z.infer<typeof Tenant>;

export const TenantCreate = z.object({
  code: z.string().min(2).max(64).regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(255),
  name_bn: z.string().optional(),
});
export type TenantCreate = z.infer<typeof TenantCreate>;
