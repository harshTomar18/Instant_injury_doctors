import { lazy, Suspense, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { publicApi } from '../services/publicApi';

const BlogDetailPage = lazy(() => import('./BlogDetailPage'));
const InsuranceDetailPage = lazy(() => import('./InsuranceDetailPage'));
const LandingPage = lazy(() => import('./LandingPage'));
const NotFoundPage = lazy(() => import('./NotFoundPage'));
const SpecialtyDetailPage = lazy(() => import('./SpecialtyDetailPage'));

const INSURANCE_SLUGS = new Set([
  'workers-compensation-doctors-new-york',
  'no-fault-doctor',
]);

export default function DynamicSlugPage() {
  const { slug } = useParams();
  const cleanSlug = String(slug || '').toLowerCase();
  const [state, setState] = useState({ resolvedSlug: '', kind: null, doc: null });

  useEffect(() => {
    let active = true;

    async function resolveSlug() {
      // 1. Check local static specialty definitions first (with aliases) for instant fallback
      const { SPECIALTY_PAGES } = await import('../data/specialtyPages');
      const staticSpec = SPECIALTY_PAGES.find(
        (sp) => sp.slug === cleanSlug || (sp.aliases || []).includes(cleanSlug)
      );
      if (staticSpec && active) {
        setState({ resolvedSlug: cleanSlug, kind: 'specialty_static', doc: staticSpec });
        return;
      }

      // 2. Check live PageContent API (supports custom Specialties & Insurance pages)
      try {
        const pageDoc = await publicApi.getPageContent(cleanSlug);
        if (active && pageDoc?.sections?.isInsurance) {
          setState({ resolvedSlug: cleanSlug, kind: 'insurance', doc: pageDoc });
          return;
        }
        if (active && pageDoc?.sections?.isSpecialty) {
          setState({ resolvedSlug: cleanSlug, kind: 'specialty', doc: pageDoc });
          return;
        }
      } catch {
        // Not a PageContent specialty/insurance record
      }

      // 3. Check Insurance seed pages in static snapshot
      if (INSURANCE_SLUGS.has(cleanSlug)) {
        const { LANDING_PAGES } = await import('../data/locations');
        const insSeed = LANDING_PAGES.find((lp) => lp.slug === cleanSlug);
        if (insSeed && active) {
          setState({ resolvedSlug: cleanSlug, kind: 'insurance_static', doc: insSeed });
          return;
        }
      }

      // 4. Check live LocationPage API, then static LANDING_PAGES fallback
      try {
        const loc = await publicApi.getLocationBySlug(cleanSlug);
        if (active && loc) {
          setState({ resolvedSlug: cleanSlug, kind: 'location', doc: loc });
          return;
        }
      } catch {
        // Fallback to static location snapshot if offline or not in DB
      }

      const { LANDING_PAGES } = await import('../data/locations');
      const staticLoc = LANDING_PAGES.find((lp) => lp.slug === cleanSlug);
      if (staticLoc && active) {
        setState({ resolvedSlug: cleanSlug, kind: 'location_static', doc: staticLoc });
        return;
      }

      // 5. Check live Blog API, then static BLOG_POSTS fallback
      try {
        const blog = await publicApi.getBlogBySlug(cleanSlug);
        if (active && blog) {
          setState({ resolvedSlug: cleanSlug, kind: 'blog', doc: blog });
          return;
        }
      } catch {
        // Fallback to static blog snapshot
      }

      const { BLOG_POSTS } = await import('../data/blogs');
      const staticBlog = BLOG_POSTS.find((bp) => bp.slug === cleanSlug);
      if (staticBlog && active) {
        setState({ resolvedSlug: cleanSlug, kind: 'blog_static', doc: staticBlog });
        return;
      }

      if (active) setState({ resolvedSlug: cleanSlug, kind: null, doc: null });
    }

    if (cleanSlug) resolveSlug();

    return () => {
      active = false;
    };
  }, [cleanSlug]);

  if (cleanSlug && state.resolvedSlug !== cleanSlug) {
    return (
      <section className="section" style={{ minHeight: '50vh', display: 'flex', alignItems: 'center' }}>
        <div className="container" style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
          Loading page...
        </div>
      </section>
    );
  }

  let content = <NotFoundPage />;

  if (state.kind === 'specialty_static' && state.doc) {
    content = <SpecialtyDetailPage page={state.doc} />;
  } else if (state.kind === 'insurance_static' && state.doc) {
    content = <InsuranceDetailPage page={state.doc} />;
  } else if (state.kind === 'location_static' && state.doc) {
    content = <LandingPage page={state.doc} />;
  } else if (state.kind === 'blog_static' && state.doc) {
    content = <BlogDetailPage post={state.doc} />;
  } else if (state.kind === 'insurance' && state.doc) {
    const p = state.doc;
    const s = p.sections || {};
    content = (
      <InsuranceDetailPage
        page={{
          slug: p.slug,
          title: p.seo?.title || p.title,
          description: p.seo?.description || s.heroLead || '',
          keywords: p.seo?.keywords || '',
          canonical: p.seo?.canonical || '',
          noIndex: Boolean(p.seo?.noIndex),
          schemaJson: p.seo?.schemaJson || '',
          badge: s.badge || 'Insurance Coverage',
          heroTitlePrefix: s.heroTitlePrefix || p.title,
          heroTitleAccent: s.heroTitleAccent || '',
          heroTitleSuffix: s.heroTitleSuffix || '',
          heroLead: s.heroLead || '',
          heroImage: s.heroImage || '/assets/hero/ljablcjsfd-ca.webp',
          trustItems: s.trustItems || [],
          aboutBadge: s.aboutBadge || 'Insurance & Coverage',
          aboutTitlePrefix: s.aboutTitlePrefix || p.title,
          aboutTitleAccent: s.aboutTitleAccent || '',
          aboutParagraphs: s.aboutParagraphs || [],
          aboutImage: s.aboutImage || s.heroImage || '/assets/specialties/pain-management-1024x683.png',
          conditionsTitlePrefix: s.conditionsTitlePrefix || 'Covered Cases &',
          conditionsTitleAccent: s.conditionsTitleAccent || 'Conditions',
          conditions: s.conditions || [],
          stepsTitlePrefix: s.stepsTitlePrefix || 'How Claims & Care',
          stepsTitleAccent: s.stepsTitleAccent || 'Work',
          steps: s.steps || [],
          stats: s.stats || [],
          faqs: s.faqs || [],
        }}
      />
    );
  } else if (state.kind === 'specialty' && state.doc) {
    const p = state.doc;
    const s = p.sections || {};
    content = (
      <SpecialtyDetailPage
        page={{
          slug: p.slug,
          title: p.seo?.title || p.title,
          description: p.seo?.description || s.heroLead || '',
          keywords: p.seo?.keywords || '',
          canonical: p.seo?.canonical || '',
          noIndex: Boolean(p.seo?.noIndex),
          schemaJson: p.seo?.schemaJson || '',
          badge: s.badge || 'Specialty Care',
          heroTitlePrefix: s.heroTitlePrefix || p.title,
          heroTitleAccent: s.heroTitleAccent || '',
          heroTitleSuffix: s.heroTitleSuffix || '',
          heroLead: s.heroLead || '',
          heroBgImage: s.heroBgImage || '/assets/hero/ljablcjsfd-ca.webp',
          trustItems: s.trustItems || [],
          aboutBadge: s.aboutBadge || 'About This Specialty',
          aboutTitlePrefix: s.aboutTitlePrefix || p.title,
          aboutTitleAccent: s.aboutTitleAccent || '',
          aboutParagraphs: s.aboutParagraphs || [],
          aboutImage: s.aboutImage || '/assets/specialties/pain-management-1024x683.png',
          aboutImageTag: s.aboutImageTag || 'Specialty Care',
          aboutCalloutTitle: s.aboutCalloutTitle || 'Same-Day Appointments',
          aboutCalloutSub: s.aboutCalloutSub || "Workers' Comp & No-Fault",
          conditionsTitlePrefix: s.conditionsTitlePrefix || 'Conditions We',
          conditionsTitleAccent: s.conditionsTitleAccent || 'Treat',
          conditions: s.conditions || [],
          stepsTitlePrefix: s.stepsTitlePrefix || 'Your Path to',
          stepsTitleAccent: s.stepsTitleAccent || 'Recovery',
          steps: s.steps || [],
          stats: s.stats || [],
          faqs: s.faqs || [],
        }}
      />
    );
  } else if (state.kind === 'location' && state.doc) {
    const d = state.doc;
    content = (
      <LandingPage
        page={{
          slug: d.slug,
          title: d.seo?.title || d.name,
          h1: d.hero?.h1 || d.name,
          description: d.seo?.description || d.hero?.lead || '',
          keywords: d.seo?.keywords || '',
          canonical: d.seo?.canonical || '',
          noIndex: Boolean(d.seo?.noIndex),
          schemaJson: d.seo?.schemaJson || '',
          badge: d.hero?.badge || 'Accident Injury Care',
          heroTitle: d.hero?.h1 || d.name,
          heroLead: d.hero?.lead || '',
          heroImage: d.hero?.image || '/assets/hero/ljablcjsfd-ca.webp',
          group: d.group || 'Location',
          trustItems: d.trustItems || [],
          aboutTitlePrefix: d.about?.titlePrefix || d.name,
          aboutTitleAccent: d.about?.titleAccent || '',
          aboutHtml: d.about?.aboutHtml || '',
          aboutParagraphs: d.about?.paragraphs || [],
          conditions: d.conditions || [],
          steps: d.steps || [],
          faqs: d.faqs || [],
        }}
      />
    );
  } else if (state.kind === 'blog' && state.doc) {
    const b = state.doc;
    content = (
      <BlogDetailPage
        post={{
          slug: b.slug,
          title: b.seo?.title || b.title,
          h1: b.h1 || b.title,
          description: b.seo?.description || b.excerpt || '',
          keywords: b.seo?.keywords || '',
          canonical: b.seo?.canonical || '',
          noIndex: Boolean(b.seo?.noIndex),
          schemaJson: b.seo?.schemaJson || '',
          category: b.category || 'pain-management',
          image: b.featuredImage || '/assets/specialties/pain-management-1024x683.png',
          contentHtml: b.contentHtml || '',
          content: b.contentBlocks || [],
        }}
      />
    );
  }

  return <Suspense fallback={null}>{content}</Suspense>;
}
