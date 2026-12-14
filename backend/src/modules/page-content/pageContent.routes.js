import { Router } from 'express';
import { z } from 'zod';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { sanitizeCmsContentFields } from '../../utils/sanitizeHtml.js';
import { PageContent } from './pageContent.model.js';

const updatePageSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  sections: z.record(z.any()).optional(),
  isPublished: z.boolean().optional(),
  seo: z
    .object({
      title: z.string().optional().default(''),
      description: z.string().optional().default(''),
      keywords: z.string().optional().default(''),
      canonical: z.string().optional().default(''),
      ogImage: z.string().optional().default(''),
      noIndex: z.boolean().optional().default(false),
      schemaJson: z.string().optional().default(''),
    })
    .optional(),
});

function validateJsonLd(raw) {
  if (!raw || !raw.trim()) return '';
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new AppError('Invalid JSON-LD schema syntax', 400);
  }
  if (typeof parsed !== 'object' || parsed === null) {
    throw new AppError('Schema JSON-LD must be a JSON object or array', 400);
  }
  return JSON.stringify(parsed, null, 2);
}

export const publicPageContentRoutes = Router();
publicPageContentRoutes.get(
  '/',
  asyncHandler(async (_req, res) => {
    const items = await PageContent.find({
      isPublished: true,
      $or: [{ 'sections.isInsurance': true }, { 'sections.isSpecialty': true }],
    })
      .select('slug title sections.isInsurance sections.isSpecialty')
      .sort({ createdAt: 1 })
      .lean();
    return sendSuccess(res, { data: items });
  })
);

publicPageContentRoutes.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const doc = await PageContent.findOne({
      slug: req.params.slug.toLowerCase(),
      isPublished: true,
    }).lean();
    if (!doc) throw new AppError('Page content not found', 404);
    return sendSuccess(res, { data: doc });
  })
);

export const adminPageContentRoutes = Router();
adminPageContentRoutes.use(authenticateAdmin);

adminPageContentRoutes.get(
  '/',
  requirePermission('page_content:read'),
  asyncHandler(async (_req, res) => {
    const items = await PageContent.find().sort({ slug: 1 }).lean();
    return sendSuccess(res, { data: items });
  })
);

adminPageContentRoutes.get(
  '/:slug',
  requirePermission('page_content:read'),
  asyncHandler(async (req, res) => {
    const doc = await PageContent.findOne({ slug: req.params.slug.toLowerCase() }).lean();
    if (!doc) throw new AppError('Page content not found', 404);
    return sendSuccess(res, { data: doc });
  })
);

adminPageContentRoutes.put(
  '/:slug',
  requirePermission('page_content:write'),
  validateBody(updatePageSchema),
  asyncHandler(async (req, res) => {
    const slug = req.params.slug.toLowerCase();
    const payload = { ...req.body };
    if (payload.sections !== undefined) {
      payload.sections = sanitizeCmsContentFields(structuredClone(payload.sections));
    }
    if (payload.seo?.schemaJson !== undefined) {
      payload.seo.schemaJson = validateJsonLd(payload.seo.schemaJson);
    }

    const existing = await PageContent.findOne({ slug });
    if (!existing) {
      const created = await PageContent.create({
        slug,
        title: payload.title || slug,
        sections: payload.sections || {},
        seo: payload.seo || {},
        isPublished: payload.isPublished ?? true,
        version: 1,
      });
      return sendSuccess(res, { status: 201, message: 'Page content created', data: created });
    }

    if (payload.title !== undefined) existing.title = payload.title;
    if (payload.sections !== undefined) existing.sections = payload.sections;
    if (payload.seo !== undefined) existing.seo = { ...existing.seo?.toObject?.(), ...payload.seo };
    if (payload.isPublished !== undefined) existing.isPublished = payload.isPublished;
    existing.version = (existing.version || 1) + 1;
    await existing.save();

    return sendSuccess(res, { message: 'Page content updated', data: existing });
  })
);

adminPageContentRoutes.delete(
  '/:slug',
  requirePermission('page_content:write'),
  asyncHandler(async (req, res) => {
    const slug = req.params.slug.toLowerCase();
    const deleted = await PageContent.findOneAndDelete({ slug });
    if (!deleted) throw new AppError('Page content not found', 404);
    return sendSuccess(res, { message: 'Page content deleted' });
  })
);
