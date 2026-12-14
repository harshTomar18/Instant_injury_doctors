import { Router } from 'express';
import { z } from 'zod';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { slugify } from '../../utils/slugify.js';
import { Category } from './category.model.js';

const catSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(500).optional().default(''),
  isActive: z.boolean().optional().default(true),
});

export const publicCategoryRoutes = Router();
publicCategoryRoutes.get(
  '/',
  asyncHandler(async (_req, res) => {
    const items = await Category.find({ isActive: true }).sort({ name: 1 }).lean();
    return sendSuccess(res, { data: items });
  })
);

export const adminCategoryRoutes = Router();
adminCategoryRoutes.use(authenticateAdmin);
adminCategoryRoutes.get(
  '/',
  requirePermission('categories:read'),
  asyncHandler(async (_req, res) => {
    const items = await Category.find().sort({ name: 1 }).lean();
    return sendSuccess(res, { data: items });
  })
);
adminCategoryRoutes.post(
  '/',
  requirePermission('categories:write'),
  validateBody(catSchema),
  asyncHandler(async (req, res) => {
    const slug = slugify(req.body.slug || req.body.name);
    const created = await Category.create({ ...req.body, slug });
    return sendSuccess(res, { status: 201, message: 'Category created', data: created });
  })
);
adminCategoryRoutes.patch(
  '/:id',
  requirePermission('categories:write'),
  validateBody(catSchema.partial()),
  asyncHandler(async (req, res) => {
    const update = { ...req.body };
    if (update.slug) update.slug = slugify(update.slug);
    const doc = await Category.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
    if (!doc) throw new AppError('Category not found', 404);
    return sendSuccess(res, { message: 'Category updated', data: doc });
  })
);
adminCategoryRoutes.delete(
  '/:id',
  requirePermission('categories:write'),
  asyncHandler(async (req, res) => {
    const doc = await Category.findByIdAndDelete(req.params.id);
    if (!doc) throw new AppError('Category not found', 404);
    return sendSuccess(res, { message: 'Category deleted' });
  })
);
