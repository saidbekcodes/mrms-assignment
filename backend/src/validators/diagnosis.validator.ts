import { z } from 'zod';
import { Severity } from '@prisma/client';

export const createDiagnosisSchema = z.object({
  icdCode: z.string().min(3, 'ICD Code must be at least 3 characters long'),
  diagnosisName: z.string().min(2, 'Diagnosis name must be at least 2 characters long'),
  description: z.string().min(2, 'Description must be at least 2 characters long'),
  severity: z.nativeEnum(Severity, {
    errorMap: () => ({ message: 'Severity must be MILD, MODERATE, or SEVERE' }),
  }),
  patientId: z.string().uuid('Invalid Patient ID format'),
});

export const updateDiagnosisSchema = createDiagnosisSchema.partial();

export type CreateDiagnosisInput = z.infer<typeof createDiagnosisSchema>;
export type UpdateDiagnosisInput = z.infer<typeof updateDiagnosisSchema>;
