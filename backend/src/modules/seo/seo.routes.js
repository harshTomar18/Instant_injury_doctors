import { Router } from 'express';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { buildFallbackSchema, resolveSeoForPath } from '../../middleware/ssrSeo.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import { asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { Blog } from '../blogs/blog.model.js';
import { LocationPage } from '../location-pages/locationPage.model.js';
import { PageContent } from '../page-content/pageContent.model.js';
import { getOrCreateSettings } from '../settings/settings.routes.js';

const generateSchema = z.object({
  type: z.enum(['page', 'location', 'blog', 'provider', 'category']).optional().default('page'),
  slug: z.string().optional().default(''),
  title: z.string().optional().default(''),
  description: z.string().optional().default(''),
  category: z.string().optional().default(''),
  location: z.string().optional().default(''),
  group: z.string().optional().default(''),
  image: z.string().optional().default(''),
  faqs: z
    .array(z.object({ q: z.string().optional().default(''), a: z.string().optional().default('') }))
    .optional()
    .default([]),
});

function buildKeywords({ cleanSlug, group, location, category }) {
  const kwSet = new Set();
  if (cleanSlug === 'home') {
    [
      'injury doctor',
      'car accident doctor',
      'no-fault doctor',
      'workers compensation doctor',
      'pain management nyc',
      'orthopedic specialist',
    ].forEach((k) => kwSet.add(k));
  } else if (cleanSlug === 'about-us') {
    [
      'about instant injury doctors',
      'accident injury specialists ny',
      'board certified injury doctors',
      'workers comp network',
    ].forEach((k) => kwSet.add(k));
  } else if (cleanSlug === 'specialty') {
    [
      'pain management specialists',
      'chiropractic care nyc',
      'orthopedic treatment',
      'physical performance therapy',
    ].forEach((k) => kwSet.add(k));
  } else if (cleanSlug === 'contact-us') {
    ['contact instant injury doctors', 'book injury appointment nyc', 'same day accident doctor'].forEach((k) =>
      kwSet.add(k)
    );
  } else {
    const slugWords = cleanSlug.replace(/-/g, ' ');
    if (slugWords) kwSet.add(slugWords);
    if (group) kwSet.add(group.toLowerCase());
    if (location) kwSet.add(`${location.toLowerCase()} injury doctor`);
    if (category) kwSet.add(category.replace(/-/g, ' '));
    kwSet.add('no-fault doctor');
    kwSet.add('workers compensation doctor');
  }
  return Array.from(kwSet).join(', ');
}

export async function generateSeoBundleOnServer(input, settingsDoc) {
  const settings = settingsDoc || (await getOrCreateSettings());
  const baseDomain = String(settings.domain || env.APP_URL).replace(/\/+$/, '');
  const cleanSlug = String(input.slug || '')
    .replace(/^\/|\/$/g, '')
    .toLowerCase();
  const canonicalPath = !cleanSlug || cleanSlug === 'home' ? '/' : `/${cleanSlug}/`;
  const canonical = `${baseDomain}${canonicalPath}`;

  const absImage = input.image
    ? input.image.startsWith('http')
      ? input.image
      : `${baseDomain}${input.image.startsWith('/') ? input.image : `/${input.image}`}`
    : `${baseDomain}/assets/specialties/pain-management-1024x683.png`;

  const keywords = buildKeywords({
    cleanSlug,
    group: input.group,
    location: input.location,
    category: input.category,
  });

  const rawJson = buildFallbackSchema({
    slug: cleanSlug || 'home',
    pageType: input.type,
    title: input.title || settings.siteName,
    description: input.description || settings.defaultSeo?.description || '',
    canonical,
    ogImage: absImage,
    faqs: input.faqs || [],
    settings,
    extra: { name: input.location || input.title },
  });

  const schemaJson = JSON.stringify(JSON.parse(rawJson), null, 2);
  return { canonical, keywords, schemaJson };
}

export const publicSeoRoutes = Router();

publicSeoRoutes.get(
  '/meta',
  asyncHandler(async (req, res) => {
    const targetPath = String(req.query.path || '/');
    const seo = await resolveSeoForPath(targetPath);
    return sendSuccess(res, { data: seo });
  })
);

export const adminSeoRoutes = Router();
adminSeoRoutes.use(authenticateAdmin);

adminSeoRoutes.post(
  '/generate',
  requirePermission('page_content:read'),
  validateBody(generateSchema),
  asyncHandler(async (req, res) => {
    const generated = await generateSeoBundleOnServer(req.body);
    return sendSuccess(res, { data: generated });
  })
);

adminSeoRoutes.post(
  '/sync-all',
  requirePermission('page_content:write'),
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    let updatedCount = 0;

    const [pages, locations, blogs] = await Promise.all([
      PageContent.find(),
      LocationPage.find(),
      Blog.find(),
    ]);

    for (const pg of pages) {
      const gen = await generateSeoBundleOnServer(
        {
          type: 'page',
          slug: pg.slug,
          title: pg.seo?.title || pg.title,
          description: pg.seo?.description || pg.sections?.heroSubtitle || '',
          image: pg.seo?.ogImage || pg.sections?.missionImage || '',
          faqs: pg.sections?.faqs || [],
        },
        settings
      );
      pg.seo = {
        ...pg.seo,
        canonical: pg.seo?.canonical || gen.canonical,
        keywords: pg.seo?.keywords || gen.keywords,
        schemaJson: pg.seo?.schemaJson || gen.schemaJson,
      };
      await pg.save();
      updatedCount += 1;
    }

    for (const loc of locations) {
      const gen = await generateSeoBundleOnServer(
        {
          type: 'location',
          slug: loc.slug,
          title: loc.seo?.title || loc.name,
          description: loc.seo?.description || loc.hero?.lead || '',
          location: loc.name,
          group: loc.group,
          image: loc.seo?.ogImage || loc.hero?.image || '',
          faqs: loc.faqs || [],
        },
        settings
      );
      loc.seo = {
        ...loc.seo,
        canonical: loc.seo?.canonical || gen.canonical,
        keywords: loc.seo?.keywords || gen.keywords,
        schemaJson: loc.seo?.schemaJson || gen.schemaJson,
      };
      await loc.save();
      updatedCount += 1;
    }

    for (const blog of blogs) {
      const gen = await generateSeoBundleOnServer(
        {
          type: 'blog',
          slug: blog.slug,
          title: blog.seo?.title || blog.title,
          description: blog.seo?.description || blog.excerpt || '',
          category: blog.category,
          image: blog.seo?.ogImage || blog.featuredImage || '',
        },
        settings
      );
      blog.seo = {
        ...blog.seo,
        canonical: blog.seo?.canonical || gen.canonical,
        keywords: blog.seo?.keywords || gen.keywords,
        schemaJson: blog.seo?.schemaJson || gen.schemaJson,
      };
      await blog.save();
      updatedCount += 1;
    }

    return sendSuccess(res, { data: { updatedCount } });
  })
);
