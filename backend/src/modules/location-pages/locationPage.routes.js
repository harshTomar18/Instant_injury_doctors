import { Router } from 'express';
import { z } from 'zod';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { sanitizeCmsContentFields } from '../../utils/sanitizeHtml.js';
import { slugify } from '../../utils/slugify.js';
import { LocationPage } from './locationPage.model.js';

const locationSchema = z.object({
  name: z.string().trim().min(2).max(200),
  slug: z.string().trim().optional(),
  group: z.string().trim().optional().default('Injury Care'),
  location: z.string().trim().optional().default(''),
  city: z.string().trim().optional().default(''),
  state: z.string().trim().optional().default('NY'),
  templateType: z.enum(['landing', 'specialty_detail']).optional().default('landing'),
  hero: z.record(z.any()).optional().default({}),
  about: z.record(z.any()).optional().default({}),
  trustItems: z.array(z.string()).optional().default([]),
  conditions: z
    .array(z.object({ title: z.string(), description: z.string(), image: z.string().optional().default('') }))
    .optional()
    .default([]),
  steps: z.array(z.object({ title: z.string(), description: z.string() })).optional().default([]),
  stats: z.array(z.object({ value: z.string(), label: z.string() })).optional().default([]),
  blocks: z.array(z.object({ tag: z.string(), text: z.string() })).optional().default([]),
  faqs: z.array(z.object({ q: z.string(), a: z.string() })).optional().default([]),
  seo: z.record(z.any()).optional().default({}),
  status: z.enum(['draft', 'published', 'archived']).optional().default('published'),
  isActive: z.boolean().optional().default(true),
});

export const publicLocationRoutes = Router();
publicLocationRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 100));
    const filter = { status: 'published', isActive: true };
    if (typeof req.query.group === 'string' && req.query.group) filter.group = req.query.group;
    const [items, total] = await Promise.all([
      LocationPage.find(filter).sort({ createdAt: -1, updatedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      LocationPage.countDocuments(filter),
    ]);
    return sendSuccess(res, {
      data: items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  })
);

publicLocationRoutes.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const doc = await LocationPage.findOne({
      slug: req.params.slug.toLowerCase(),
      status: 'published',
      isActive: true,
    }).lean();
    if (!doc) throw new AppError('Page not found', 404);
    return sendSuccess(res, { data: doc });
  })
);

export const adminLocationRoutes = Router();
adminLocationRoutes.use(authenticateAdmin);

adminLocationRoutes.get(
  '/',
  requirePermission('locations:read'),
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const filter = {};
    if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
    if (req.query.search) {
      const rx = { $regex: String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
      filter.$or = [{ name: rx }, { slug: rx }, { location: rx }, { group: rx }];
    }
    const [items, total] = await Promise.all([
      LocationPage.find(filter).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      LocationPage.countDocuments(filter),
    ]);
    return sendSuccess(res, {
      data: items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  })
);

adminLocationRoutes.post(
  '/',
  requirePermission('locations:write'),
  validateBody(locationSchema),
  asyncHandler(async (req, res) => {
    const slug = slugify(req.body.slug || req.body.name);
    const payload = sanitizeCmsContentFields({ ...req.body, slug });
    const doc = await LocationPage.create(payload);
    return sendSuccess(res, { status: 201, message: 'Location page created', data: doc });
  })
);

adminLocationRoutes.patch(
  '/:id',
  requirePermission('locations:write'),
  validateBody(locationSchema.partial()),
  asyncHandler(async (req, res) => {
    const update = sanitizeCmsContentFields({ ...req.body });
    if (update.slug) update.slug = slugify(update.slug);
    const doc = await LocationPage.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
    if (!doc) throw new AppError('Location page not found', 404);
    return sendSuccess(res, { message: 'Location page updated', data: doc });
  })
);

adminLocationRoutes.delete(
  '/:id',
  requirePermission('locations:write'),
  asyncHandler(async (req, res) => {
    const doc = await LocationPage.findByIdAndDelete(req.params.id);
    if (!doc) throw new AppError('Location page not found', 404);
    return sendSuccess(res, { message: 'Location page deleted' });
  })
);
