import { z } from 'zod';

export const providerBodySchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().optional(),
  specialty: z.string().trim().min(2).max(120),
  borough: z.string().trim().max(120).optional().default(''),
  city: z.string().trim().max(120).optional().default(''),
  state: z.string().trim().max(40).optional().default('NY'),
  rating: z.coerce.number().min(0).max(5).optional().default(4.8),
  reviews: z.coerce.number().int().min(0).optional().default(0),
  badges: z.array(z.string().trim()).optional().default([]),
  image: z.string().trim().optional().default('/assets/providers/dummyimg.jpg'),
  bio: z.string().trim().max(3000).optional().default(''),
  phone: z.string().trim().max(40).optional().default(''),
  address: z.string().trim().max(300).optional().default(''),
  featured: z.boolean().optional().default(false),
  verified: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
});

export const providerUpdateSchema = providerBodySchema.partial();
