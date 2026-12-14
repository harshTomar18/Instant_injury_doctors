import { Router } from 'express';
import { z } from 'zod';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { sanitizeRichHtml } from '../../utils/sanitizeHtml.js';
import { slugify } from '../../utils/slugify.js';
import { Blog } from './blog.model.js';

const blogSchema = z.object({
  title: z.string().trim().min(3).max(220),
  h1: z.string().trim().max(240).optional().default(''),
  slug: z.string().trim().optional(),
  excerpt: z.string().trim().max(600).optional().default(''),
  contentHtml: z.string().optional().default(''),
  contentBlocks: z.array(z.object({ tag: z.string(), text: z.string() })).optional().default([]),
  featuredImage: z.string().trim().optional().default(''),
  category: z.string().trim().optional().default('pain-management'),
  tags: z.array(z.string().trim()).optional().default([]),
  authorName: z.string().trim().optional().default('Instant Injury Doctors Editorial'),
  status: z.enum(['draft', 'published', 'scheduled', 'archived']).optional().default('draft'),
  scheduledAt: z.string().datetime().optional().nullable(),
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
    .optional()
    .default({}),
});

export const publicBlogRoutes = Router();
publicBlogRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 24));
    const filter = { status: 'published' };
    if (typeof req.query.category === 'string' && req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category;
    }
    const [items, total] = await Promise.all([
      Blog.find(filter).sort({ publishedAt: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Blog.countDocuments(filter),
    ]);
    return sendSuccess(res, {
      data: items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  })
);

publicBlogRoutes.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const doc = await Blog.findOne({ slug: req.params.slug.toLowerCase(), status: 'published' }).lean();
    if (!doc) throw new AppError('Blog post not found', 404);
    return sendSuccess(res, { data: doc });
  })
);

export const adminBlogRoutes = Router();
adminBlogRoutes.use(authenticateAdmin);

adminBlogRoutes.get(
  '/',
  requirePermission('blogs:read'),
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
    if (req.query.search) {
      const rx = { $regex: String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
      filter.$or = [{ title: rx }, { excerpt: rx }, { slug: rx }];
    }
    const items = await Blog.find(filter).sort({ updatedAt: -1 }).lean();
    return sendSuccess(res, { data: items });
  })
);

adminBlogRoutes.post(
  '/',
  requirePermission('blogs:write'),
  validateBody(blogSchema),
  asyncHandler(async (req, res) => {
    const slug = slugify(req.body.slug || req.body.title);
    const sanitizedHtml = sanitizeRichHtml(req.body.contentHtml);
    const publishedAt = req.body.status === 'published' ? new Date() : null;
    const doc = await Blog.create({
      ...req.body,
      slug,
      h1: req.body.h1 || req.body.title,
      contentHtml: sanitizedHtml,
      authorId: req.user._id,
      publishedAt,
      scheduledAt: req.body.scheduledAt ? new Date(req.body.scheduledAt) : null,
    });
    return sendSuccess(res, { status: 201, message: 'Blog created', data: doc });
  })
);

adminBlogRoutes.patch(
  '/:id',
  requirePermission('blogs:write'),
  validateBody(blogSchema.partial()),
  asyncHandler(async (req, res) => {
    const doc = await Blog.findById(req.params.id);
    if (!doc) throw new AppError('Blog post not found', 404);

    const payload = { ...req.body };
    if (payload.slug) payload.slug = slugify(payload.slug);
    if (payload.contentHtml !== undefined) payload.contentHtml = sanitizeRichHtml(payload.contentHtml);
    if (payload.status === 'published' && !doc.publishedAt) payload.publishedAt = new Date();
    if (payload.scheduledAt !== undefined) {
      payload.scheduledAt = payload.scheduledAt ? new Date(payload.scheduledAt) : null;
    }

    Object.assign(doc, payload);
    await doc.save();
    return sendSuccess(res, { message: 'Blog updated', data: doc });
  })
);

adminBlogRoutes.delete(
  '/:id',
  requirePermission('blogs:write'),
  asyncHandler(async (req, res) => {
    const doc = await Blog.findByIdAndDelete(req.params.id);
    if (!doc) throw new AppError('Blog post not found', 404);
    return sendSuccess(res, { message: 'Blog deleted' });
  })
);
