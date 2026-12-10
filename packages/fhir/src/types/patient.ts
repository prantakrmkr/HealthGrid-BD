import { z } from 'zod';
import { FhirResource } from './resource';

export const PatientIdentifier = z.object({
  system: z.string(),
  value: z.string(),
  use: z.enum(['usual', 'official', 'temp', 'secondary', 'old']).optional(),
});
export type PatientIdentifier = z.infer<typeof PatientIdentifier>;

export const Patient = FhirResource.extend({
  resourceType: z.literal('Patient'),
  identifier: z.array(PatientIdentifier).optional(),
  name: z.array(z.object({
    family: z.string().optional(),
    given: z.array(z.string()).optional(),
    text: z.string().optional(),
  })).optional(),
  gender: z.enum(['male', 'female', 'other', 'unknown']).optional(),
  birthDate: z.string().optional(),
  address: z.array(z.object({
    line: z.array(z.string()).optional(),
    city: z.string().optional(),
    district: z.string().optional(),
    postalCode: z.string().optional(),
    country: z.string().optional(),
    text: z.string().optional(),
  })).optional(),
  telecom: z.array(z.object({
    system: z.enum(['phone', 'email', 'url']),
    value: z.string(),
    use: z.enum(['home', 'work', 'temp', 'old', 'mobile']).optional(),
  })).optional(),
});
export type Patient = z.infer<typeof Patient>;
