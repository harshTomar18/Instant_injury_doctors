import { z } from 'zod';

export const createDoctorInquirySchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  email: z.string().trim().email(),
  phone: z.string().trim().regex(/^[0-9()\-\s+]{7,25}$/, 'Valid phone number is required'),
  specialty: z.string().trim().min(2).max(120),
  licenseNumber: z.string().trim().max(80).optional().default(''),
  npiNumber: z.string().trim().max(40).optional().default(''),
  practiceName: z.string().trim().max(160).optional().default(''),
  locations: z.array(z.string().trim()).optional().default([]),
  message: z.string().trim().max(2000).optional().default(''),
});

export const updateDoctorInquirySchema = z.object({
  status: z.enum(['pending', 'reviewed', 'approved', 'rejected']).optional(),
  adminNotes: z.string().trim().max(3000).optional(),
  isArchived: z.boolean().optional(),
});
