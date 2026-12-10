import { z } from 'zod';
import { FhirResource } from './resource';

export const ObservationStatus = z.enum([
  'registered', 'preliminary', 'final', 'amended', 'corrected',
  'cancelled', 'entered-in-error', 'unknown',
]);
export type ObservationStatus = z.infer<typeof ObservationStatus>;

export const Observation = FhirResource.extend({
  resourceType: z.literal('Observation'),
  status: ObservationStatus,
  code: z.object({
    coding: z.array(z.object({
      system: z.string().optional(),
      code: z.string(),
      display: z.string().optional(),
    })),
    text: z.string().optional(),
  }),
  subject: z.object({ reference: z.string() }).optional(),
  effectiveDateTime: z.string().optional(),
  valueQuantity: z.object({
    value: z.number(),
    unit: z.string().optional(),
    system: z.string().optional(),
    code: z.string().optional(),
  }).optional(),
});
export type Observation = z.infer<typeof Observation>;
