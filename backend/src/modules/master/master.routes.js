import { Router } from 'express';
import { z } from 'zod';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { slugify } from '../../utils/slugify.js';
import { Provider } from '../providers/provider.model.js';
import { MasterRecord } from './master.model.js';

const masterSchema = z.object({
  type: z.enum(['specialty', 'location', 'city', 'insurance', 'case_type']),
  name: z.string().trim().min(2).max(140),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(500).optional().default(''),
  displayOrder: z.coerce.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const publicMasterRoutes = Router();
publicMasterRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = { isActive: true };
    if (typeof req.query.type === 'string' && req.query.type) filter.type = req.query.type;
    const items = await MasterRecord.find(filter).sort({ type: 1, displayOrder: 1, name: 1 }).lean();
    return sendSuccess(res, { data: items });
  })
);

export const adminMasterRoutes = Router();
adminMasterRoutes.use(authenticateAdmin);

adminMasterRoutes.get(
  '/',
  requirePermission('master:read'),
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.type && req.query.type !== 'all') filter.type = req.query.type;
    const items = await MasterRecord.find(filter).sort({ type: 1, displayOrder: 1, name: 1 }).lean();
    return sendSuccess(res, { data: items });
  })
);

adminMasterRoutes.post(
  '/',
  requirePermission('master:write'),
  validateBody(masterSchema),
  asyncHandler(async (req, res) => {
    const slug = slugify(req.body.slug || req.body.name);
    const doc = await MasterRecord.create({ ...req.body, slug });
    return sendSuccess(res, { status: 201, message: 'Master record created', data: doc });
  })
);

adminMasterRoutes.patch(
  '/:id',
  requirePermission('master:write'),
  validateBody(masterSchema.partial()),
  asyncHandler(async (req, res) => {
    const update = { ...req.body };
    if (update.slug) update.slug = slugify(update.slug);
    const doc = await MasterRecord.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
    if (!doc) throw new AppError('Master record not found', 404);
    return sendSuccess(res, { message: 'Master record updated', data: doc });
  })
);

adminMasterRoutes.delete(
  '/:id',
  requirePermission('master:write'),
  asyncHandler(async (req, res) => {
    const doc = await MasterRecord.findById(req.params.id);
    if (!doc) throw new AppError('Master record not found', 404);

    if (doc.type === 'specialty') {
      const refCount = await Provider.countDocuments({ specialty: doc.name });
      if (refCount > 0) {
        throw new AppError(
          `Cannot delete specialty "${doc.name}" because ${refCount} providers still reference it. Archive it instead.`,
          409
        );
      }
    }
    if (doc.type === 'location') {
      const refCount = await Provider.countDocuments({ borough: doc.name });
      if (refCount > 0) {
        throw new AppError(
          `Cannot delete location "${doc.name}" because ${refCount} providers still reference it. Archive it instead.`,
          409
        );
      }
    }

    await doc.deleteOne();
    return sendSuccess(res, { message: 'Master record deleted' });
  })
);
