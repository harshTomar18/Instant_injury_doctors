import { Router } from 'express';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import { asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { SiteSettings } from './settings.model.js';

const settingsUpdateSchema = z.object({
  siteName: z.string().trim().min(2).max(160).optional(),
  shortName: z.string().trim().min(2).max(160).optional(),
  domain: z
    .string()
    .trim()
    .refine((v) => !v || /^https?:\/\/.+/.test(v), 'Domain must start with http:// or https://')
    .optional(),
  phoneDisplay: z.string().trim().max(40).optional(),
  phoneHref: z.string().trim().max(60).optional(),
  email: z.string().trim().email().optional(),
  address: z.string().trim().max(300).optional(),
  hours: z.string().trim().max(120).optional(),
  logo: z.string().trim().optional(),
  footerLogo: z.string().trim().optional(),
  socials: z
    .object({
      facebook: z.string().trim().optional().default(''),
      instagram: z.string().trim().optional().default(''),
    })
    .optional(),
  footerDescription: z.string().trim().max(600).optional(),
  disclaimer: z.string().trim().max(1000).optional(),
  defaultSeo: z
    .object({
      title: z.string().trim().optional(),
      description: z.string().trim().optional(),
      ogImage: z.string().trim().optional(),
    })
    .optional(),
  navigation: z.record(z.any()).optional(),
  notifyEmails: z.array(z.string().email()).optional(),
});

export async function getOrCreateSettings() {
  let doc = await SiteSettings.findOne({ key: 'global' }).lean();
  if (!doc) {
    doc = (await SiteSettings.create({ key: 'global', domain: env.APP_URL })).toObject();
  }
  return doc;
}

export const publicSettingsRoutes = Router();
publicSettingsRoutes.get(
  '/public',
  asyncHandler(async (_req, res) => {
    const doc = await getOrCreateSettings();
    const { notifyEmails: _hidden, ...publicFields } = doc;
    return sendSuccess(res, {
      data: {
        ...publicFields,
        domain: doc.domain || env.APP_URL,
      },
    });
  })
);

export const adminSettingsRoutes = Router();
adminSettingsRoutes.use(authenticateAdmin);

adminSettingsRoutes.get(
  '/',
  requireRole('super_admin', 'admin'),
  asyncHandler(async (_req, res) => {
    const doc = await getOrCreateSettings();
    return sendSuccess(res, { data: doc });
  })
);

adminSettingsRoutes.put(
  '/',
  requireRole('super_admin'),
  validateBody(settingsUpdateSchema),
  asyncHandler(async (req, res) => {
    await getOrCreateSettings();
    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'global' },
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean();
    return sendSuccess(res, { message: 'Settings updated', data: updated });
  })
);
