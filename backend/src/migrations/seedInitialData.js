import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { seedSuperAdminIfNeeded } from '../modules/auth/auth.service.js';
import { Blog } from '../modules/blogs/blog.model.js';
import { Category } from '../modules/categories/category.model.js';
import { Faq } from '../modules/faqs/faq.model.js';
import { LocationPage } from '../modules/location-pages/locationPage.model.js';
import { MasterRecord } from '../modules/master/master.model.js';
import { PageContent } from '../modules/page-content/pageContent.model.js';
import { Provider } from '../modules/providers/provider.model.js';
import { SiteSettings } from '../modules/settings/settings.model.js';
import { slugify } from '../utils/slugify.js';
import { BLOG_CATEGORIES, BLOG_POSTS } from '../../../src/data/blogs.js';
import {
  ACCEPTED_INSURANCES,
  HERO_STATS,
  INJURIES_BY_BODY_AREA,
  TESTIMONIALS,
  WHY_CHOOSE_US,
} from '../../../src/data/homepage.js';
import { LANDING_PAGES } from '../../../src/data/locations.js';
import { FOOTER_NAV, HEADER_NAV, SITE_CONFIG } from '../../../src/data/navigation.js';
import { PROVIDERS } from '../../../src/data/providers.js';
import { SPECIALTIES } from '../../../src/data/specialties.js';
import { SPECIALTY_PAGES } from '../../../src/data/specialtyPages.js';

async function runSeed() {
  if (env.isProd && process.argv.includes('--force') === false) {
    throw new Error('Refusing to run seed in production without --force flag');
  }

  await connectDB();
  await seedSuperAdminIfNeeded();

  // 1. Settings
  await SiteSettings.updateOne(
    { key: 'global' },
    {
      $setOnInsert: {
        key: 'global',
        siteName: SITE_CONFIG.brandName,
        shortName: SITE_CONFIG.shortName,
        domain: env.APP_URL,
        phoneDisplay: SITE_CONFIG.phoneDisplay,
        phoneHref: SITE_CONFIG.phoneHref,
        email: SITE_CONFIG.email,
        hours: SITE_CONFIG.hours,
        logo: SITE_CONFIG.logo,
        footerLogo: SITE_CONFIG.footerLogo,
        socials: SITE_CONFIG.socials,
        navigation: { header: HEADER_NAV, footer: FOOTER_NAV },
      },
    },
    { upsert: true }
  );

  // 2. Categories
  for (const cat of BLOG_CATEGORIES) {
    await Category.updateOne(
      { slug: cat.slug },
      { $setOnInsert: { name: cat.name, slug: cat.slug, isActive: true } },
      { upsert: true }
    );
  }

  // 3. Providers
  for (let i = 0; i < PROVIDERS.length; i++) {
    const p = PROVIDERS[i];
    const slug = slugify(p.name);
    await Provider.updateOne(
      { slug },
      {
        $setOnInsert: {
          name: p.name,
          slug,
          specialty: p.specialty,
          borough: p.borough || '',
          rating: p.rating || 4.8,
          reviews: p.reviews || 0,
          badges: p.badges || [],
          image: p.image || '/assets/providers/dummyimg.jpg',
          featured: i < 12,
          verified: true,
          isActive: true,
        },
      },
      { upsert: true }
    );
  }

  // 4. Blogs
  for (const b of BLOG_POSTS) {
    await Blog.updateOne(
      { slug: b.slug },
      {
        $setOnInsert: {
          title: b.title,
          h1: b.h1,
          slug: b.slug,
          excerpt: b.description,
          contentBlocks: b.content || [],
          featuredImage: b.image,
          category: b.category,
          status: 'published',
          publishedAt: new Date(),
          seo: { title: b.title, description: b.description, ogImage: b.image },
        },
      },
      { upsert: true }
    );
  }

  // 5. Specialty Detail & Location Pages
  const specSlugSet = new Set();
  for (const sp of SPECIALTY_PAGES) {
    specSlugSet.add(sp.slug);
    await LocationPage.updateOne(
      { slug: sp.slug },
      {
        $setOnInsert: {
          name: sp.heroTitlePrefix,
          slug: sp.slug,
          group: sp.badge,
          templateType: 'specialty_detail',
          hero: {
            badge: sp.badge,
            h1: sp.heroTitlePrefix,
            accentText: sp.heroTitleAccent,
            suffixText: sp.heroTitleSuffix,
            lead: sp.heroLead,
            bgImage: sp.heroBgImage,
            image: sp.aboutImage,
          },
          about: {
            badge: sp.aboutBadge,
            titlePrefix: sp.aboutTitlePrefix,
            titleAccent: sp.aboutTitleAccent,
            paragraphs: sp.aboutParagraphs,
            image: sp.aboutImage,
            imageTag: sp.aboutImageTag,
            calloutTitle: sp.aboutCalloutTitle,
            calloutSub: sp.aboutCalloutSub,
          },
          trustItems: sp.trustItems,
          conditions: sp.conditions,
          steps: sp.steps,
          stats: sp.stats,
          faqs: sp.faqs,
          seo: { title: sp.title, description: sp.description, ogImage: sp.aboutImage },
          status: 'published',
          isActive: true,
        },
      },
      { upsert: true }
    );

    for (let idx = 0; idx < (sp.faqs || []).length; idx++) {
      const f = sp.faqs[idx];
      await Faq.updateOne(
        { question: f.q, category: sp.slug },
        {
          $setOnInsert: {
            question: f.q,
            answer: f.a,
            category: sp.slug,
            location: 'All',
            displayOrder: idx,
            isActive: true,
            schemaEligible: true,
          },
        },
        { upsert: true }
      );
    }
  }

  for (const lp of LANDING_PAGES) {
    if (specSlugSet.has(lp.slug)) continue;
    await LocationPage.updateOne(
      { slug: lp.slug },
      {
        $setOnInsert: {
          name: lp.h1,
          slug: lp.slug,
          group: lp.group,
          templateType: 'landing',
          hero: {
            badge: lp.group,
            h1: lp.h1,
            lead: lp.description,
            image: lp.heroImage,
          },
          blocks: lp.blocks || [],
          seo: { title: lp.title, description: lp.description, ogImage: lp.heroImage },
          status: 'published',
          isActive: true,
        },
      },
      { upsert: true }
    );
  }

  // 6. Master Records
  const masterSeeds = [
    ...SPECIALTIES.map((s, i) => ({ type: 'specialty', name: s.title, slug: s.id, description: s.description, displayOrder: i })),
    ...['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island', 'New Jersey', 'Connecticut'].map((loc, i) => ({
      type: 'location',
      name: loc,
      slug: slugify(loc),
      displayOrder: i,
    })),
    ...['Auto Accident', 'Workplace', 'Other'].map((ct, i) => ({
      type: 'case_type',
      name: ct,
      slug: slugify(ct),
      displayOrder: i,
    })),
  ];
  for (const m of masterSeeds) {
    await MasterRecord.updateOne(
      { type: m.type, slug: m.slug },
      { $setOnInsert: { ...m, isActive: true } },
      { upsert: true }
    );
  }

  // 7. Page Contents
  const pageSeeds = [
    {
      slug: 'home',
      title: 'Instant Injury Doctors | Find Best Injury Doctors',
      sections: {
        heroStats: HERO_STATS,
        acceptedInsurances: ACCEPTED_INSURANCES,
        specialties: SPECIALTIES,
        injuriesByBodyArea: INJURIES_BY_BODY_AREA,
        whyChooseUs: WHY_CHOOSE_US,
        testimonials: TESTIMONIALS,
      },
      seo: {
        title: 'Instant Injury Doctors | Find Best Injury Doctors',
        description:
          "Get seen by board-certified injury specialists with same-day appointments across 30+ locations in NY, NJ, and CT. Workers' Compensation and No-Fault accepted.",
      },
    },
    {
      slug: 'about-us',
      title: 'About Us - Instant Injury Doctor',
      sections: {
        foundedYear: '2009',
        ratingScore: '4.9',
      },
      seo: {
        title: 'About Us - Instant Injury Doctor',
        description:
          "Since 2009, we've built a trusted network of specialists dedicated to helping injury victims recover faster.",
      },
    },
    {
      slug: 'specialty',
      title: 'Specialty - Instant Injury Doctor',
      sections: { specialties: SPECIALTIES },
      seo: {
        title: 'Specialty - Instant Injury Doctor',
        description: 'Explore Pain Management, Chiropractic Care, Orthopedics, and Physical Performance Therapy.',
      },
    },
    {
      slug: 'contact-us',
      title: 'Contact Us - Instant Injury Doctor',
      sections: {},
      seo: {
        title: 'Contact Us - Instant Injury Doctor',
        description: 'Contact Instant Injury Doctors Monday through Friday, 8:30 AM to 6 PM.',
      },
    },
  ];

  for (const pg of pageSeeds) {
    await PageContent.updateOne({ slug: pg.slug }, { $setOnInsert: pg }, { upsert: true });
  }

  console.log('Seed migration completed successfully.');
  await disconnectDB();
}

runSeed().catch((err) => {
  console.error('Seed migration failed:', err);
  process.exit(1);
});
