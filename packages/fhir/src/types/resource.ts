import { z } from 'zod';

export const FhirResourceType = z.enum([
  'Patient', 'Practitioner', 'Encounter', 'Observation',
  'Location', 'Organization', 'AuditEvent',
  'MedicationRequest', 'MedicationDispense',
  'ServiceRequest', 'DiagnosticReport',
]);
export type FhirResourceType = z.infer<typeof FhirResourceType>;

export const FhirMeta = z.object({
  versionId: z.string().optional(),
  lastUpdated: z.string().optional(),
});
export type FhirMeta = z.infer<typeof FhirMeta>;

export const FhirResource = z.object({
  resourceType: FhirResourceType,
  id: z.string(),
  meta: FhirMeta.optional(),
});
export type FhirResource = z.infer<typeof FhirResource>;
