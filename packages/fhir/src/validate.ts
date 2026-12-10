import { z, ZodError } from 'zod';
import { FhirResource } from './types/resource';

export type ValidationResult =
  | { valid: true; data: z.infer<typeof FhirResource> }
  | { valid: false; error: ZodError };

export function validate(input: unknown): ValidationResult {
  const result = FhirResource.safeParse(input);
  if (result.success) return { valid: true, data: result.data };
  return { valid: false, error: result.error };
}
