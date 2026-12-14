import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { Blog } from '../modules/blogs/blog.model.js';
import { Category } from '../modules/categories/category.model.js';
import { LocationPage } from '../modules/location-pages/locationPage.model.js';
import { PageContent } from '../modules/page-content/pageContent.model.js';
import { Provider } from '../modules/providers/provider.model.js';
import { getOrCreateSettings } from '../modules/settings/settings.routes.js';
import { escapeHtml } from '../utils/sanitizeHtml.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_INDEX = path.resolve(__dirname, '../../../dist/index.html');
let cachedIndexHtml = null;
const seoResponseCache = new Map();
const SEO_CACHE_TTL_MS = 30 * 1000;

async function getDistIndexHtml() {
  if (env.isProd && cachedIndexHtml) return cachedIndexHtml;
  const html = await fs.readFile(DIST_INDEX, 'utf8');
  if (env.isProd) cachedIndexHtml = html;
  return html;
}

const STATIC_PAGE_DEFAULTS = {
  home: {
    title: 'Instant Injury Doctors | Find Best Injury Doctors',
    description:
      "Get seen by board-certified injury specialists with same-day appointments across 30+ locations in NY, NJ, and CT. Workers' Compensation and No-Fault accepted.",
    keywords:
      "injury doctor, car accident doctor, no-fault doctor, workers compensation doctor, pain management nyc, orthopedic specialist",
    h1: 'Injured in an Accident? Get Expert Care Today',
  },
  'about-us': {
    title: 'About Us - Instant Injury Doctor',
    description:
      "Since 2009, we've built a trusted network of specialists dedicated to helping injury victims recover faster — with compassion, expertise, and zero red tape.",
    keywords:
      'about instant injury doctors, accident injury specialists ny, board certified injury doctors, workers comp network',
    h1: 'About Us',
  },
  specialty: {
    title: 'Our Medical Specialties - Instant Injury Doctor',
    description:
      'Explore Pain Management, Chiropractic Care, Orthopedics, and Physical Performance Therapy across our NY, NJ, and CT injury care network.',
    keywords:
      'pain management specialists, chiropractic care nyc, orthopedic treatment, physical performance therapy',
    h1: 'Our Medical Specialties',
  },
  locations: {
    title: 'Locations - Instant Injury Doctor',
    description:
      'Browse all 30+ Instant Injury Doctors clinic locations across New York, Manhattan, Brooklyn, Queens, The Bronx, Staten Island, and Long Island.',
    keywords:
      'injury doctor locations nyc, accident clinics manhattan brooklyn queens bronx, no-fault clinic near me',
    h1: 'Our Injury Care Locations',
  },
  providers: {
    title: 'Meet Our Providers - Instant Injury Doctor',
    description:
      'Browse 48+ verified, board-certified pain management specialists, chiropractors, orthopedic doctors, and physical therapists across NY, NJ, and CT.',
    keywords:
      'injury doctors nyc, board certified pain management doctors, workers comp doctors ny, no-fault chiropractors',
    h1: 'Meet Our Providers',
  },
  blogs: {
    title: 'Injury Care & Recovery Blog - Instant Injury Doctor',
    description:
      "Medical guides and recovery resources on pain management, chiropractic care, orthopedics, physical therapy, No-Fault, and Workers' Compensation.",
    keywords:
      'accident recovery blog, no-fault insurance guide, workers compensation medical guide, pain management tips',
    h1: 'Injury Care & Recovery Blog',
  },
  'contact-us': {
    title: 'Contact Us - Instant Injury Doctor',
    description:
      'Have a question? Our friendly team is ready to help you Monday through Friday, 8:30 AM to 6 PM. Call 1-888-669-1947 or send us a message.',
    keywords:
      'contact instant injury doctors, book injury appointment nyc, same day accident doctor',
    h1: 'Contact Us',
  },
  'request-an-appointment': {
    title: 'Request An Appointment - Instant Injury Doctor',
    description:
      'Request a same-day or next-day appointment with a board-certified accident & injury doctor in NY, NJ, or CT.',
    keywords:
      'request appointment injury doctor, same day accident doctor appointment, no-fault appointment nyc',
    h1: 'Request An Appointment',
  },
  'thank-you': {
    title: 'Thank You - Instant Injury Doctor',
    description:
      'Thank you for contacting Instant Injury Doctors. Our care coordination team will reach out shortly.',
    keywords: 'instant injury doctors appointment confirmation',
    h1: 'Thank You',
  },
};

function normalizePathname(rawPath) {
  let p = String(rawPath || '/').split('?')[0].trim();
  if (!p.startsWith('/')) p = `/${p}`;
  if (p.length > 1 && !p.endsWith('/')) p = `${p}/`;
  return p;
}

export function buildFallbackSchema({ slug, pageType, title, description, canonical, ogImage, faqs, settings, extra }) {
  const siteName = settings.siteName || 'Instant Injury Doctors';
  const phone = settings.phoneDisplay || '1-888-669-1947';
  const email = settings.email || 'info@instantinjurydoctors.com';

  let mainEntity;
  if (slug === 'home') {
    mainEntity = {
      '@type': 'MedicalOrganization',
      name: siteName,
      url: canonical,
      telephone: phone,
      email,
      areaServed: ['New York', 'New Jersey', 'Connecticut'],
      medicalSpecialty: ['PainManagement', 'Orthopedic', 'Chiropractic', 'PhysicalTherapy'],
      description,
    };
  } else if (slug === 'about-us') {
    mainEntity = {
      '@type': 'AboutPage',
      name: title,
      url: canonical,
      description,
      mainEntity: { '@type': 'MedicalOrganization', name: siteName, foundingDate: '2009', telephone: phone },
    };
  } else if (slug === 'contact-us') {
    mainEntity = {
      '@type': 'ContactPage',
      name: title,
      url: canonical,
      description,
      mainEntity: {
        '@type': 'MedicalOrganization',
        name: siteName,
        telephone: phone,
        email,
        openingHours: settings.hours || 'Mo-Fr 08:30-18:00',
      },
    };
  } else if (pageType === 'blog') {
    mainEntity = {
      '@type': 'Article',
      headline: title,
      description,
      image: ogImage || undefined,
      mainEntityOfPage: canonical,
      publisher: { '@type': 'Organization', name: siteName },
    };
  } else if (pageType === 'provider') {
    mainEntity = {
      '@type': 'Physician',
      name: extra?.name || title,
      medicalSpecialty: extra?.specialty || 'Injury Care',
      url: canonical,
      image: ogImage || undefined,
      telephone: phone,
    };
  } else if (pageType === 'location') {
    mainEntity = {
      '@type': 'MedicalWebPage',
      name: title,
      url: canonical,
      description,
      primaryImageOfPage: ogImage || undefined,
      about: {
        '@type': 'MedicalClinic',
        name: `${siteName}${extra?.name ? ` - ${extra.name}` : ''}`,
        telephone: phone,
      },
    };
  } else {
    mainEntity = {
      '@type': 'MedicalWebPage',
      name: title,
      url: canonical,
      description,
    };
  }

  const validFaqs = Array.isArray(faqs) ? faqs.filter((f) => f?.q && f?.a) : [];
  if (validFaqs.length > 0) {
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        mainEntity,
        {
          '@type': 'FAQPage',
          mainEntity: validFaqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', ...mainEntity });
}

function buildSsrBodyHtml({ isAdmin, settings, h1, description, bodyParagraphs = [], bodyHtml = '', faqs = [] }) {
  if (isAdmin) return '';
  const safeSite = escapeHtml(settings.siteName || 'Instant Injury Doctors');
  const safeH1 = escapeHtml(h1 || settings.siteName || 'Instant Injury Doctors');
  const safeDesc = escapeHtml(description || '');
  const validFaqs = Array.isArray(faqs) ? faqs.filter((f) => f?.q && f?.a) : [];

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about-us/', label: 'About Us' },
    { href: '/specialty/', label: 'Specialty' },
    { href: '/providers/', label: 'Providers' },
    { href: '/blogs/', label: 'Blogs' },
    { href: '/contact-us/', label: 'Contact Us' },
    { href: '/request-an-appointment/', label: 'Request Appointment' },
  ]
    .map((l) => `<a href="${l.href}">${escapeHtml(l.label)}</a>`)
    .join(' | ');

  const parasHtml = bodyParagraphs
    .filter(Boolean)
    .slice(0, 8)
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('\n      ');

  const faqsHtml =
    validFaqs.length > 0
      ? `<section><h2>Frequently Asked Questions</h2>${validFaqs
          .slice(0, 12)
          .map((f) => `<article><h3>${escapeHtml(f.q)}</h3><div>${f.a}</div></article>`)
          .join('')}</section>`
      : '';

  return `
  <div data-ssr-seo="true" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">
    <header>
      <a href="/">${safeSite}</a>
      <nav aria-label="Main navigation">${navLinks}</nav>
    </header>
    <main>
      <h1>${safeH1}</h1>
      ${safeDesc ? `<p>${safeDesc}</p>` : ''}
      ${parasHtml}
      ${bodyHtml ? `<div>${bodyHtml}</div>` : ''}
      ${faqsHtml}
    </main>
  </div>`;
}

export async function resolveSeoForPath(rawPath) {
  const settings = await getOrCreateSettings();
  const baseUrl = String(settings.domain || env.APP_URL).replace(/\/+$/, '');
  const pathname = normalizePathname(rawPath);
  const slug = pathname === '/' ? 'home' : pathname.replace(/^\/|\/$/g, '').toLowerCase();
  const isAdmin = pathname.startsWith('/admin');

  const staticDef = STATIC_PAGE_DEFAULTS[slug];
  let title = staticDef?.title || settings.defaultSeo?.title || settings.siteName;
  let description = staticDef?.description || settings.defaultSeo?.description || '';
  let keywords = staticDef?.keywords || '';
  let ogImage = settings.defaultSeo?.ogImage || '';
  let canonical = `${baseUrl}${pathname}`;
  let noIndex = isAdmin || pathname === '/thank-you/';
  let schemaJson = '';
  let pageType = 'website';
  let h1 = staticDef?.h1 || title;
  let bodyParagraphs = [];
  let bodyHtml = '';
  let faqs = [];
  let extra = {};

  // Priority 1: Specific PageContent record
  const pageDoc = await PageContent.findOne({ slug, isPublished: true }).lean();
  if (pageDoc) {
    const s = pageDoc.sections || {};
    title = pageDoc.seo?.title || pageDoc.title || title;
    description = pageDoc.seo?.description || s.heroSubtitle || s.hero?.lead || description;
    keywords = pageDoc.seo?.keywords || keywords;
    ogImage = pageDoc.seo?.ogImage || s.missionImage || s.hero?.bgImage || ogImage;
    if (pageDoc.seo?.canonical) canonical = pageDoc.seo.canonical;
    if (pageDoc.seo?.noIndex) noIndex = true;
    if (pageDoc.seo?.schemaJson) schemaJson = pageDoc.seo.schemaJson;
    h1 = s.heroTitle || (s.hero ? `${s.hero.headlineWhite || ''} ${s.hero.headlineTeal || ''}`.trim() : '') || h1;
    faqs = Array.isArray(s.faqs) ? s.faqs : [];
    if (s.missionPara1) bodyParagraphs.push(s.missionPara1);
    if (s.missionPara2) bodyParagraphs.push(s.missionPara2);
    if (s.hero?.lead) bodyParagraphs.push(s.hero.lead);
  } else if (slug.startsWith('category/')) {
    const catSlug = slug.replace('category/', '');
    const cat = await Category.findOne({ slug: catSlug, isActive: true }).lean();
    if (cat) {
      title = `${cat.name} - ${settings.shortName}`;
      description = cat.description || description;
      keywords = `${cat.name.toLowerCase()}, injury care articles, no-fault doctor, workers compensation`;
      h1 = cat.name;
      if (cat.description) bodyParagraphs.push(cat.description);
    }
  } else if (slug.startsWith('providers/')) {
    const provSlug = slug.replace('providers/', '');
    const prov = await Provider.findOne({ slug: provSlug, isActive: true }).lean();
    if (prov) {
      pageType = 'provider';
      title = `${prov.name} | ${prov.specialty} - ${settings.shortName}`;
      description = `${prov.name} (${prov.specialty}) in ${prov.borough || prov.city}. Rated ${prov.rating}/5 across ${prov.reviews} reviews.`;
      keywords = `${prov.name.toLowerCase()}, ${prov.specialty.toLowerCase()}, ${String(prov.borough || prov.city || '').toLowerCase()} injury doctor`;
      ogImage = prov.image || ogImage;
      h1 = prov.name;
      extra = { name: prov.name, specialty: prov.specialty };
      bodyParagraphs.push(description);
    }
  } else {
    // Priority 2: LocationPage or Blog
    const loc = await LocationPage.findOne({ slug, status: 'published', isActive: true }).lean();
    if (loc) {
      pageType = 'location';
      title = loc.seo?.title || loc.name || title;
      description = loc.seo?.description || loc.hero?.lead || description;
      keywords =
        loc.seo?.keywords ||
        `${slug.replace(/-/g, ' ')}, ${String(loc.group || '').toLowerCase()}, no-fault doctor, workers compensation doctor`;
      ogImage = loc.seo?.ogImage || loc.hero?.image || ogImage;
      if (loc.seo?.canonical) canonical = loc.seo.canonical;
      if (loc.seo?.noIndex) noIndex = true;
      if (loc.seo?.schemaJson) schemaJson = loc.seo.schemaJson;
      h1 = loc.hero?.titlePrefix ? `${loc.hero.titlePrefix} ${loc.hero.titleAccent || ''}`.trim() : loc.name;
      extra = { name: loc.name };
      faqs = Array.isArray(loc.faqs) ? loc.faqs : [];
      if (loc.hero?.lead) bodyParagraphs.push(loc.hero.lead);
      if (loc.about?.aboutHtml) bodyHtml = loc.about.aboutHtml;
      else if (Array.isArray(loc.about?.paragraphs)) bodyParagraphs.push(...loc.about.paragraphs);
    } else {
      const blog = await Blog.findOne({ slug, status: 'published' }).lean();
      if (blog) {
        pageType = 'blog';
        title = blog.seo?.title || blog.title || title;
        description = blog.seo?.description || blog.excerpt || description;
        keywords =
          blog.seo?.keywords ||
          `${slug.replace(/-/g, ' ')}, ${String(blog.category || '').replace(/-/g, ' ')}, injury doctor`;
        ogImage = blog.seo?.ogImage || blog.featuredImage || ogImage;
        if (blog.seo?.canonical) canonical = blog.seo.canonical;
        if (blog.seo?.noIndex) noIndex = true;
        if (blog.seo?.schemaJson) schemaJson = blog.seo.schemaJson;
        h1 = blog.h1 || blog.title;
        if (blog.excerpt) bodyParagraphs.push(blog.excerpt);
        if (blog.contentHtml) bodyHtml = blog.contentHtml;
      }
    }
  }

  const absoluteOgImage = ogImage
    ? ogImage.startsWith('http')
      ? ogImage
      : `${baseUrl}${ogImage.startsWith('/') ? ogImage : `/${ogImage}`}`
    : `${baseUrl}/assets/Fab-Icon-IID.png`;

  if (!schemaJson && !isAdmin) {
    schemaJson = buildFallbackSchema({
      slug,
      pageType,
      title,
      description,
      canonical,
      ogImage: absoluteOgImage,
      faqs,
      settings,
      extra,
    });
  }

  const ssrBodyHtml = buildSsrBodyHtml({
    isAdmin,
    settings,
    h1,
    description,
    bodyParagraphs,
    bodyHtml,
    faqs,
  });

  return {
    title,
    description,
    keywords,
    canonical,
    ogImage: absoluteOgImage,
    ogType: pageType === 'blog' ? 'article' : 'website',
    siteName: settings.siteName || 'Instant Injury Doctors',
    noIndex,
    schemaJson,
    ssrBodyHtml,
  };
}

export function injectSeoIntoHtml(html, seo) {
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta[^>]+name=["'](?:description|keywords|author|robots|twitter:[^"']+)["'][^>]*>/gi, '')
    .replace(/<meta[^>]+property=["']og:[^"']+["'][^>]*>/gi, '')
    .replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<script[^>]+id=["']ssr-ld-json["'][^>]*>[\s\S]*?<\/script>/gi, '');

  const robotsContent = seo.noIndex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    seo.description ? `<meta name="description" content="${escapeHtml(seo.description)}" />` : '',
    seo.keywords ? `<meta name="keywords" content="${escapeHtml(seo.keywords)}" />` : '',
    `<meta name="author" content="${escapeHtml(seo.siteName || 'Instant Injury Doctors')}" />`,
    `<meta name="robots" content="${robotsContent}" />`,
    `<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`,
    `<link rel="alternate" type="text/plain" title="LLMs Context" href="/llms.txt" />`,
    `<meta property="og:type" content="${escapeHtml(seo.ogType || 'website')}" />`,
    seo.siteName ? `<meta property="og:site_name" content="${escapeHtml(seo.siteName)}" />` : '',
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    seo.description ? `<meta property="og:description" content="${escapeHtml(seo.description)}" />` : '',
    `<meta property="og:url" content="${escapeHtml(seo.canonical)}" />`,
    seo.ogImage ? `<meta property="og:image" content="${escapeHtml(seo.ogImage)}" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    seo.description ? `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />` : '',
    seo.ogImage ? `<meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />` : '',
  ].filter(Boolean);

  if (seo.schemaJson) {
    try {
      const valid = JSON.stringify(JSON.parse(seo.schemaJson)).replace(/</g, '\\u003c');
      tags.push(`<script id="ssr-ld-json" type="application/ld+json">${valid}</script>`);
    } catch {
      // Skip invalid JSON-LD safely
    }
  }

  out = out.replace('</head>', `  ${tags.join('\n  ')}\n</head>`);
  if (seo.ssrBodyHtml) {
    out = out.replace('<div id="root"></div>', `<div id="root">${seo.ssrBodyHtml}</div>`);
  }
  return out;
}

export async function ssrSeoMiddleware(req, res, next) {
  if (req.method !== 'GET') return next();
  if (
    req.path.startsWith('/api/') ||
    req.path.startsWith('/uploads/') ||
    req.path.startsWith('/assets/') ||
    /\.(js|css|png|jpg|jpeg|webp|svg|ico|xml|xsl|txt|json)$/i.test(req.path)
  ) {
    return next();
  }

  try {
    const html = await getDistIndexHtml();
    const cacheKey = normalizePathname(req.path);
    const now = Date.now();
    const cached = seoResponseCache.get(cacheKey);
    let seo;
    if (cached && cached.expiresAt > now) {
      seo = cached.seo;
    } else {
      seo = await resolveSeoForPath(req.path);
      if (seoResponseCache.size > 500) seoResponseCache.clear();
      seoResponseCache.set(cacheKey, { seo, expiresAt: now + SEO_CACHE_TTL_MS });
    }
    const enriched = injectSeoIntoHtml(html, seo);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(enriched);
  } catch {
    // If dist/index.html doesn't exist yet in dev mode, pass through
    return next();
  }
}
