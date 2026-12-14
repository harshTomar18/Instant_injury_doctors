import { Router } from 'express';
import { z } from 'zod';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requirePermission, requireRole } from '../../middleware/rbac.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { RedirectRule } from './redirect.model.js';

function normalizePath(p) {
  let s = String(p || '').trim();
  if (!s.startsWith('/')) s = `/${s}`;
  if (s.length > 1 && !s.endsWith('/')) s = `${s}/`;
  return s.toLowerCase();
}

const redirectBodySchema = z.object({
  sourceUrl: z.string().trim().min(1),
  destinationUrl: z.string().trim().min(1),
  type: z.coerce.number().refine((v) => v === 301 || v === 302, 'Type must be 301 or 302').default(301),
  isActive: z.boolean().optional().default(true),
});

export const publicRedirectRoutes = Router();
publicRedirectRoutes.get(
  '/active',
  asyncHandler(async (_req, res) => {
    const rules = await RedirectRule.find({ isActive: true })
      .select('sourceUrl destinationUrl type')
      .lean();
    return sendSuccess(res, { data: rules });
  })
);

export const adminRedirectRoutes = Router();
adminRedirectRoutes.use(authenticateAdmin);

adminRedirectRoutes.get(
  '/',
  requirePermission('redirects:read'),
  asyncHandler(async (_req, res) => {
    const items = await RedirectRule.find().sort({ createdAt: -1 }).lean();
    return sendSuccess(res, { data: items });
  })
);

adminRedirectRoutes.post(
  '/',
  requireRole('super_admin'),
  validateBody(redirectBodySchema),
  asyncHandler(async (req, res) => {
    const sourceUrl = normalizePath(req.body.sourceUrl);
    const destRaw = req.body.destinationUrl.trim();
    if (/^https?:\/\//i.test(destRaw) || destRaw.startsWith('//')) {
      throw new AppError('External redirects are disallowed for security. Use relative internal paths.', 400);
    }
    const destinationUrl = normalizePath(destRaw);
    if (sourceUrl === destinationUrl) {
      throw new AppError('Source and destination cannot be identical (redirect loop)', 400);
    }

    const reverseConflict = await RedirectRule.findOne({
      sourceUrl: destinationUrl,
      destinationUrl: sourceUrl,
      isActive: true,
    });
    if (reverseConflict) {
      throw new AppError('Redirect loop detected with an existing rule', 409);
    }

    const created = await RedirectRule.create({
      sourceUrl,
      destinationUrl,
      type: req.body.type,
      isActive: req.body.isActive,
      createdBy: req.user._id,
    });
    return sendSuccess(res, { status: 201, message: 'Redirect rule created', data: created });
  })
);

adminRedirectRoutes.patch(
  '/:id',
  requireRole('super_admin'),
  validateBody(redirectBodySchema.partial()),
  asyncHandler(async (req, res) => {
    const update = { ...req.body };
    if (update.sourceUrl) update.sourceUrl = normalizePath(update.sourceUrl);
    if (update.destinationUrl) {
      if (/^https?:\/\//i.test(update.destinationUrl) || update.destinationUrl.startsWith('//')) {
        throw new AppError('External redirects are disallowed', 400);
      }
      update.destinationUrl = normalizePath(update.destinationUrl);
    }
    const doc = await RedirectRule.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
    if (!doc) throw new AppError('Redirect rule not found', 404);
    return sendSuccess(res, { message: 'Redirect updated', data: doc });
  })
);

adminRedirectRoutes.delete(
  '/:id',
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const doc = await RedirectRule.findByIdAndDelete(req.params.id);
    if (!doc) throw new AppError('Redirect rule not found', 404);
    return sendSuccess(res, { message: 'Redirect deleted' });
  })
);
