import { z } from 'zod';

export const createAppointmentSchema = z.object({
  role: z.enum(['Patient', 'Attorney / Case Manager']).optional().default('Patient'),
  patientName: z.string().trim().min(2, 'Full name is required').max(160),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, '').length === 10, 'Phone number must be 10 digits'),
  email: z.string().trim().email('Valid email is required'),
  zipCode: z
    .string()
    .trim()
    .regex(/^(\d{5,6}(-\d{4})?)?$/, 'Invalid ZIP code')
    .optional()
    .default(''),
  accidentDate: z
    .string()
    .trim()
    .max(40)
    .refine((v) => {
      if (!v) return true;
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      return v <= today;
    }, 'Injury date cannot be in the future')
    .optional()
    .default(''),
  caseType: z
    .enum(['Workplace', 'Auto Accident', 'Other', 'General Inquiry'])
    .optional()
    .default('Auto Accident'),
  providerId: z.string().trim().optional().nullable(),
  providerName: z.string().trim().max(160).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
  sourcePage: z.string().trim().max(200).optional().default('/'),
});

export const updateAppointmentSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']).optional(),
  internalNotes: z.string().trim().max(3000).optional(),
  note: z.string().trim().max(500).optional(),
});
