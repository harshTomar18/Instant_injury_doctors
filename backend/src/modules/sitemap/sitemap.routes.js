import { Router } from 'express';
import { env } from '../../config/env.js';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { escapeXml } from '../../utils/sanitizeHtml.js';
import { Blog } from '../blogs/blog.model.js';
import { Category } from '../categories/category.model.js';
import { LocationPage } from '../location-pages/locationPage.model.js';
import { PageContent } from '../page-content/pageContent.model.js';
import { Provider } from '../providers/provider.model.js';
import { getOrCreateSettings } from '../settings/settings.routes.js';

function getBaseUrl(settings) {
  return String(settings?.domain || env.APP_URL).replace(/\/+$/, '');
}

function buildUrlSet(entries) {
  const rows = entries
    .slice(0, 50000)
    .map((e) => {
      const loc = `<loc>${escapeXml(e.loc)}</loc>`;
      const lastmod = e.lastmod ? `<lastmod>${new Date(e.lastmod).toISOString()}</lastmod>` : '';
      return `  <url>${loc}${lastmod}</url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows}
</urlset>`;
}

export const sitemapRoutes = Router();

sitemapRoutes.get(
  '/robots.txt',
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    const base = getBaseUrl(settings);
    const aiAndSearchBots = [
      'Googlebot',
      'Google-Extended',
      'Bingbot',
      'GPTBot',
      'OAI-SearchBot',
      'ChatGPT-User',
      'ClaudeBot',
      'anthropic-ai',
      'PerplexityBot',
      'Applebot',
      'Applebot-Extended',
    ];
    const botRules = aiAndSearchBots.flatMap((bot) => [
      `User-agent: ${bot}`,
      'Allow: /',
      'Disallow: /admin/',
      'Disallow: /api/',
      'Disallow: /thank-you/',
      '',
    ]);
    const body = [
      ...botRules,
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin/',
      'Disallow: /api/',
      'Disallow: /thank-you/',
      '',
      `Sitemap: ${base}/sitemap.xml`,
      `# LLMs Directory: ${base}/llms.txt`,
      `# LLMs Full Context: ${base}/llms-full.txt`,
    ].join('\n');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.send(body);
  })
);

sitemapRoutes.get('/sitemap.xsl', (_req, res) => {
  res.setHeader('Content-Type', 'application/xslt+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="2.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="en">
      <head>
        <title>XML Sitemap</title>
        <style>
          body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:#061529; color:#e2e8f0; padding:32px; }
          .wrap { max-width:980px; margin:0 auto; background:#0a1f3c; border:1px solid rgba(0,180,166,0.3); border-radius:14px; padding:28px; }
          h1 { margin:0 0 8px; color:#00b4a6; font-size:24px; }
          p { margin:0 0 20px; color:#9aaabb; font-size:14px; }
          table { width:100%; border-collapse:collapse; font-size:14px; }
          th, td { text-align:left; padding:10px 12px; border-bottom:1px solid rgba(255,255,255,0.08); }
          th { color:#5eead4; font-weight:600; }
          a { color:#ffffff; text-decoration:none; }
          a:hover { color:#00b4a6; text-decoration:underline; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <h1>Dynamic XML Sitemap</h1>
          <p>Generated dynamically from published database records.</p>
          <xsl:if test="s:sitemapindex">
            <table>
              <thead><tr><th>Child Sitemap</th><th>Last Modified</th></tr></thead>
              <tbody>
                <xsl:for-each select="s:sitemapindex/s:sitemap">
                  <tr>
                    <td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td>
                    <td><xsl:value-of select="s:lastmod"/></td>
                  </tr>
                </xsl:for-each>
              </tbody>
            </table>
          </xsl:if>
          <xsl:if test="s:urlset">
            <table>
              <thead><tr><th>URL</th><th>Last Modified</th></tr></thead>
              <tbody>
                <xsl:for-each select="s:urlset/s:url">
                  <tr>
                    <td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td>
                    <td><xsl:value-of select="s:lastmod"/></td>
                  </tr>
                </xsl:for-each>
              </tbody>
            </table>
          </xsl:if>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>`);
});

sitemapRoutes.get(
  '/sitemap.xml',
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    const base = getBaseUrl(settings);
    const now = new Date().toISOString();
    const children = [
      'sitemap-pages.xml',
      'sitemap-specialties.xml',
      'sitemap-insurance.xml',
      'sitemap-locations.xml',
      'sitemap-categories.xml',
      'sitemap-blogs.xml',
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${children.map((c) => `  <sitemap><loc>${escapeXml(`${base}/${c}`)}</loc><lastmod>${now}</lastmod></sitemap>`).join('\n')}
</sitemapindex>`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    return res.send(xml);
  })
);

const DEFAULT_SPECIALTY_SLUGS = [
  'pain-management-specialists',
  'physical-performance-therapy',
  'orthopedic-treatment',
  'chiropractic-care-new-york-ny',
];

const DEFAULT_INSURANCE_SLUGS = [
  'workers-compensation-doctors-new-york',
  'no-fault-doctor',
];

sitemapRoutes.get(
  '/sitemap-pages.xml',
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    const base = getBaseUrl(settings);
    const pages = await PageContent.find().select('slug isPublished seo.noIndex sections.isSpecialty sections.isInsurance updatedAt').lean();
    const pageBySlug = new Map(pages.map((p) => [p.slug, p]));
    const staticSlugs = [
      'home',
      'about-us',
      'specialty',
      'locations',
      'providers',
      'blogs',
      'contact-us',
      'request-an-appointment',
    ];
    const excludedGroupSlugs = new Set([...DEFAULT_SPECIALTY_SLUGS, ...DEFAULT_INSURANCE_SLUGS]);
    const allSlugs = Array.from(new Set([...staticSlugs, ...pages.map((p) => p.slug)]));
    const entries = [];

    for (const slug of allSlugs) {
      if (slug === 'thank-you' || excludedGroupSlugs.has(slug)) continue;
      const doc = pageBySlug.get(slug);
      if (doc && (doc.sections?.isSpecialty || doc.sections?.isInsurance)) continue;
      if (doc && (!doc.isPublished || doc.seo?.noIndex)) continue;
      const pathStr = slug === 'home' ? '/' : `/${slug}/`;
      entries.push({ loc: `${base}${pathStr}`, lastmod: doc?.updatedAt || new Date() });
    }
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    return res.send(buildUrlSet(entries));
  })
);

sitemapRoutes.get(
  '/sitemap-specialties.xml',
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    const base = getBaseUrl(settings);
    const pages = await PageContent.find({
      $or: [{ slug: { $in: DEFAULT_SPECIALTY_SLUGS } }, { 'sections.isSpecialty': true }],
    })
      .select('slug isPublished seo.noIndex updatedAt')
      .lean();
    const bySlug = new Map(pages.map((p) => [p.slug, p]));
    const allSlugs = Array.from(new Set([...DEFAULT_SPECIALTY_SLUGS, ...pages.map((p) => p.slug)]));
    const entries = [];
    for (const slug of allSlugs) {
      const doc = bySlug.get(slug);
      if (doc && (!doc.isPublished || doc.seo?.noIndex)) continue;
      entries.push({ loc: `${base}/${slug}/`, lastmod: doc?.updatedAt || new Date() });
    }
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    return res.send(buildUrlSet(entries));
  })
);

sitemapRoutes.get(
  '/sitemap-insurance.xml',
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    const base = getBaseUrl(settings);
    const pages = await PageContent.find({
      $or: [{ slug: { $in: DEFAULT_INSURANCE_SLUGS } }, { 'sections.isInsurance': true }],
    })
      .select('slug isPublished seo.noIndex updatedAt')
      .lean();
    const bySlug = new Map(pages.map((p) => [p.slug, p]));
    const allSlugs = Array.from(new Set([...DEFAULT_INSURANCE_SLUGS, ...pages.map((p) => p.slug)]));
    const entries = [];
    for (const slug of allSlugs) {
      const doc = bySlug.get(slug);
      if (doc && (!doc.isPublished || doc.seo?.noIndex)) continue;
      entries.push({ loc: `${base}/${slug}/`, lastmod: doc?.updatedAt || new Date() });
    }
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    return res.send(buildUrlSet(entries));
  })
);

sitemapRoutes.get(
  '/sitemap-locations.xml',
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    const base = getBaseUrl(settings);
    const docs = await LocationPage.find({
      status: 'published',
      isActive: true,
      'seo.noIndex': { $ne: true },
    })
      .select('slug updatedAt')
      .lean();
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    return res.send(buildUrlSet(docs.map((d) => ({ loc: `${base}/${d.slug}/`, lastmod: d.updatedAt }))));
  })
);

sitemapRoutes.get(
  '/sitemap-categories.xml',
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    const base = getBaseUrl(settings);
    const docs = await Category.find({ isActive: true }).select('slug updatedAt').lean();
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    return res.send(buildUrlSet(docs.map((d) => ({ loc: `${base}/category/${d.slug}/`, lastmod: d.updatedAt }))));
  })
);

sitemapRoutes.get(
  '/sitemap-blogs.xml',
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    const base = getBaseUrl(settings);
    const docs = await Blog.find({ status: 'published', 'seo.noIndex': { $ne: true } })
      .select('slug updatedAt publishedAt')
      .lean();
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    return res.send(
      buildUrlSet(docs.map((d) => ({ loc: `${base}/${d.slug}/`, lastmod: d.updatedAt || d.publishedAt })))
    );
  })
);

sitemapRoutes.get(
  '/llms.txt',
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    const base = getBaseUrl(settings);
    const [locations, blogs, categories] = await Promise.all([
      LocationPage.find({ status: 'published', isActive: true, 'seo.noIndex': { $ne: true } })
        .select('name slug seo.description')
        .limit(100)
        .lean(),
      Blog.find({ status: 'published', 'seo.noIndex': { $ne: true } })
        .select('title slug excerpt')
        .limit(50)
        .lean(),
      Category.find({ isActive: true }).select('name slug').lean(),
    ]);
    const lines = [
      `# ${settings.siteName}`,
      `> ${settings.defaultSeo?.description || ''}`,
      '',
      `Website: ${base}`,
      `Sitemap: ${base}/sitemap.xml`,
      `Full AI Context: ${base}/llms-full.txt`,
      `Phone: ${settings.phoneDisplay}`,
      `Email: ${settings.email}`,
      `Hours: ${settings.hours}`,
      '',
      '## Key Pages',
      `- Home: ${base}/`,
      `- About Us: ${base}/about-us/`,
      `- Providers Directory: ${base}/providers/`,
      `- Medical Specialties: ${base}/specialty/`,
      `- Injury Care Blog: ${base}/blogs/`,
      `- Contact Us: ${base}/contact-us/`,
      `- Request Appointment: ${base}/request-an-appointment/`,
      '',
      '## Specialty & Location Pages',
      ...locations.map((l) => `- [${l.name}](${base}/${l.slug}/)${l.seo?.description ? `: ${l.seo.description}` : ''}`),
      '',
      '## Blog Categories',
      ...categories.map((c) => `- [${c.name}](${base}/category/${c.slug}/)`),
      '',
      '## Articles',
      ...blogs.map((b) => `- [${b.title}](${base}/${b.slug}/)${b.excerpt ? `: ${b.excerpt}` : ''}`),
    ];
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    return res.send(lines.join('\n'));
  })
);

sitemapRoutes.get(
  '/llms-full.txt',
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    const base = getBaseUrl(settings);
    const [pages, locations, blogs, providers] = await Promise.all([
      PageContent.find({ isPublished: true, 'seo.noIndex': { $ne: true } }).lean(),
      LocationPage.find({ status: 'published', isActive: true, 'seo.noIndex': { $ne: true } }).lean(),
      Blog.find({ status: 'published', 'seo.noIndex': { $ne: true } }).lean(),
      Provider.find({ isActive: true }).select('name specialty borough city rating reviews').limit(80).lean(),
    ]);

    const stripTags = (html) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const out = [
      `# ${settings.siteName} — Full AI Knowledge Base`,
      `URL: ${base}`,
      `Phone: ${settings.phoneDisplay} | Email: ${settings.email} | Hours: ${settings.hours}`,
      '',
      '## Core Pages',
      ...pages.map((p) => {
        const pathUrl = p.slug === 'home' ? `${base}/` : `${base}/${p.slug}/`;
        const faqs = Array.isArray(p.sections?.faqs)
          ? p.sections.faqs.map((f) => `  - Q: ${f.q}\n    A: ${stripTags(f.a)}`).join('\n')
          : '';
        return `### ${p.seo?.title || p.title} (${pathUrl})\n${p.seo?.description || ''}${faqs ? `\nFAQs:\n${faqs}` : ''}\n`;
      }),
      '## Location & Case-Type Pages',
      ...locations.map((l) => {
        const faqs = Array.isArray(l.faqs)
          ? l.faqs.map((f) => `  - Q: ${f.q}\n    A: ${stripTags(f.a)}`).join('\n')
          : '';
        return `### ${l.name} (${base}/${l.slug}/)\n${l.hero?.lead || l.seo?.description || ''}\n${stripTags(l.about?.aboutHtml)}${faqs ? `\nFAQs:\n${faqs}` : ''}\n`;
      }),
      '## Medical Providers',
      ...providers.map((pr) => `- ${pr.name} — ${pr.specialty} (${pr.borough || pr.city}) | ${pr.rating}/5 (${pr.reviews} reviews)`),
      '',
      '## Published Articles',
      ...blogs.map((b) => `### ${b.title} (${base}/${b.slug}/)\n${b.excerpt || ''}\n${stripTags(b.contentHtml).slice(0, 1200)}\n`),
    ];

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    return res.send(out.join('\n'));
  })
);

export const adminSitemapRoutes = Router();
adminSitemapRoutes.use(authenticateAdmin);
adminSitemapRoutes.get(
  '/',
  requirePermission('sitemap:read'),
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    const base = getBaseUrl(settings);
    const [pagesCount, specialtiesCount, insuranceCount, locationsCount, categoriesCount, blogsCount] = await Promise.all([
      PageContent.countDocuments({ isPublished: true, 'sections.isSpecialty': { $ne: true }, 'sections.isInsurance': { $ne: true } }),
      PageContent.countDocuments({ isPublished: true, 'sections.isSpecialty': true }),
      PageContent.countDocuments({ isPublished: true, 'sections.isInsurance': true }),
      LocationPage.countDocuments({ status: 'published', isActive: true, 'seo.noIndex': { $ne: true } }),
      Category.countDocuments({ isActive: true }),
      Blog.countDocuments({ status: 'published', 'seo.noIndex': { $ne: true } }),
    ]);

    return sendSuccess(res, {
      data: {
        baseUrl: base,
        sitemaps: [
          { name: 'Sitemap Index', url: `${base}/sitemap.xml`, count: 6 },
          { name: 'Pages Sitemap', url: `${base}/sitemap-pages.xml`, count: pagesCount + 7 },
          { name: 'Specialties Sitemap', url: `${base}/sitemap-specialties.xml`, count: Math.max(specialtiesCount, DEFAULT_SPECIALTY_SLUGS.length) },
          { name: 'Insurance Sitemap', url: `${base}/sitemap-insurance.xml`, count: Math.max(insuranceCount, DEFAULT_INSURANCE_SLUGS.length) },
          { name: 'Locations Sitemap', url: `${base}/sitemap-locations.xml`, count: locationsCount },
          { name: 'Categories Sitemap', url: `${base}/sitemap-categories.xml`, count: categoriesCount },
          { name: 'Blogs Sitemap', url: `${base}/sitemap-blogs.xml`, count: blogsCount },
          { name: 'Robots.txt', url: `${base}/robots.txt`, count: 1 },
          { name: 'LLMs.txt', url: `${base}/llms.txt`, count: locationsCount + blogsCount },
          { name: 'LLMs Full Context', url: `${base}/llms-full.txt`, count: locationsCount + blogsCount },
        ],
      },
    });
  })
);
