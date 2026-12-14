import { Router } from 'express';
import { z } from 'zod';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { toCsv } from '../../utils/csv.js';
import { sanitizeRichHtml } from '../../utils/sanitizeHtml.js';
import { Faq } from './faq.model.js';

const faqBodySchema = z.object({
  question: z.string().trim().min(5).max(400),
  answer: z.string().trim().min(5).max(3000),
  category: z.string().trim().max(100).optional().default('General'),
  location: z.string().trim().max(100).optional().default('All'),
  displayOrder: z.coerce.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
  schemaEligible: z.boolean().optional().default(true),
});

export const publicFaqRoutes = Router();
publicFaqRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = { isActive: true };
    if (typeof req.query.category === 'string' && req.query.category) filter.category = req.query.category;
    if (typeof req.query.location === 'string' && req.query.location) filter.location = req.query.location;
    const items = await Faq.find(filter).sort({ displayOrder: 1, createdAt: 1 }).lean();
    return sendSuccess(res, { data: items });
  })
);

export const adminFaqRoutes = Router();
adminFaqRoutes.use(authenticateAdmin);

adminFaqRoutes.get(
  '/',
  requirePermission('faqs:read'),
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.category && req.query.category !== 'all') filter.category = req.query.category;
    if (req.query.search) {
      const rx = { $regex: String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
      filter.$or = [{ question: rx }, { answer: rx }];
    }
    const items = await Faq.find(filter).sort({ displayOrder: 1, createdAt: -1 }).lean();
    return sendSuccess(res, { data: items });
  })
);

adminFaqRoutes.get(
  '/export',
  requirePermission('faqs:export'),
  asyncHandler(async (_req, res) => {
    const items = await Faq.find().sort({ displayOrder: 1 }).lean();
    const csv = toCsv(
      [
        { key: 'question', label: 'question' },
        { key: 'answer', label: 'answer' },
        { key: 'category', label: 'category' },
        { key: 'location', label: 'location' },
        { key: 'displayOrder', label: 'displayOrder' },
        { key: 'isActive', label: 'isActive' },
        { key: 'schemaEligible', label: 'schemaEligible' },
      ],
      items
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="faqs.csv"');
    return res.status(200).send(csv);
  })
);

adminFaqRoutes.post(
  '/',
  requirePermission('faqs:write'),
  validateBody(faqBodySchema),
  asyncHandler(async (req, res) => {
    const payload = { ...req.body, answer: sanitizeRichHtml(req.body.answer) };
    const doc = await Faq.create(payload);
    return sendSuccess(res, { status: 201, message: 'FAQ created', data: doc });
  })
);

adminFaqRoutes.patch(
  '/:id',
  requirePermission('faqs:write'),
  validateBody(faqBodySchema.partial()),
  asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    if (payload.answer !== undefined) payload.answer = sanitizeRichHtml(payload.answer);
    const doc = await Faq.findByIdAndUpdate(req.params.id, { $set: payload }, { new: true });
    if (!doc) throw new AppError('FAQ not found', 404);
    return sendSuccess(res, { message: 'FAQ updated', data: doc });
  })
);

adminFaqRoutes.delete(
  '/:id',
  requirePermission('faqs:write'),
  asyncHandler(async (req, res) => {
    const doc = await Faq.findByIdAndDelete(req.params.id);
    if (!doc) throw new AppError('FAQ not found', 404);
    return sendSuccess(res, { message: 'FAQ deleted' });
  })
);
