import { useEffect, useState } from 'react';
import DetailPageView from '../components/DetailPageView';
import { publicApi } from '../services/publicApi';

export default function InsuranceDetailPage({ page: initialPage }) {
  const [liveDoc, setLiveDoc] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadLive() {
      try {
        const pc = await publicApi.getPageContent(initialPage.slug);
        if (active && pc) {
          setLiveDoc({ kind: 'pageContent', doc: pc });
          return;
        }
      } catch {
        // Fallback to location-pages API if not saved in PageContent yet
      }

      try {
        const loc = await publicApi.getLocationBySlug(initialPage.slug);
        if (active && loc) {
          setLiveDoc({ kind: 'location', doc: loc });
        }
      } catch {
        if (active) setLiveDoc(null);
      }
    }

    loadLive();
    return () => {
      active = false;
    };
  }, [initialPage.slug]);

  const page = (() => {
    if (!liveDoc) return initialPage;
    if (liveDoc.kind === 'pageContent') {
      const pc = liveDoc.doc;
      const s = pc.sections || {};
      return {
        ...initialPage,
        title: pc.seo?.title || pc.title || initialPage.title,
        description: pc.seo?.description || s.heroLead || initialPage.description,
        keywords: pc.seo?.keywords || '',
        canonical: pc.seo?.canonical || '',
        noIndex: Boolean(pc.seo?.noIndex),
        schemaJson: pc.seo?.schemaJson || '',
        ogImage: pc.seo?.ogImage || s.heroImage || initialPage.heroImage,
        badge: s.badge || initialPage.badge,
        heroTitlePrefix: s.heroTitlePrefix ?? initialPage.heroTitlePrefix ?? initialPage.h1,
        heroTitleAccent: s.heroTitleAccent ?? initialPage.heroTitleAccent ?? '',
        heroTitleSuffix: s.heroTitleSuffix ?? initialPage.heroTitleSuffix ?? '',
        heroLead: s.heroLead || initialPage.heroLead,
        heroImage: s.heroImage || initialPage.heroImage,
        trustItems: s.trustItems?.length ? s.trustItems : initialPage.trustItems,
        aboutBadge: s.aboutBadge || initialPage.aboutBadge || 'Insurance & Coverage',
        aboutTitlePrefix: s.aboutTitlePrefix ?? initialPage.aboutTitlePrefix,
        aboutTitleAccent: s.aboutTitleAccent ?? initialPage.aboutTitleAccent,
        aboutParagraphs: s.aboutParagraphs?.length ? s.aboutParagraphs : initialPage.aboutParagraphs,
        aboutImage: s.aboutImage || initialPage.aboutImage || s.heroImage || initialPage.heroImage,
        conditionsTitlePrefix: s.conditionsTitlePrefix ?? initialPage.conditionsTitlePrefix ?? 'Covered Cases &',
        conditionsTitleAccent: s.conditionsTitleAccent ?? initialPage.conditionsTitleAccent ?? 'Conditions',
        conditions: s.conditions?.length ? s.conditions : initialPage.conditions,
        stepsTitlePrefix: s.stepsTitlePrefix ?? initialPage.stepsTitlePrefix ?? 'How Claims & Care',
        stepsTitleAccent: s.stepsTitleAccent ?? initialPage.stepsTitleAccent ?? 'Work',
        steps: s.steps?.length ? s.steps : initialPage.steps,
        stats: s.stats?.length ? s.stats : initialPage.stats,
        faqs: s.faqs?.length ? s.faqs : initialPage.faqs,
      };
    }

    const loc = liveDoc.doc;
    return {
      ...initialPage,
      title: loc.seo?.title || initialPage.title,
      description: loc.seo?.description || initialPage.description,
      keywords: loc.seo?.keywords || '',
      canonical: loc.seo?.canonical || '',
      noIndex: Boolean(loc.seo?.noIndex),
      schemaJson: loc.seo?.schemaJson || '',
      ogImage: loc.seo?.ogImage || loc.hero?.image || initialPage.heroImage,
      badge: loc.hero?.badge || initialPage.badge,
      heroTitlePrefix: loc.hero?.h1 || initialPage.heroTitlePrefix || initialPage.h1,
      heroLead: loc.hero?.lead || initialPage.heroLead,
      heroImage: loc.hero?.image || initialPage.heroImage,
      trustItems: loc.trustItems?.length ? loc.trustItems : initialPage.trustItems,
      aboutTitlePrefix: loc.about?.titlePrefix || initialPage.aboutTitlePrefix,
      aboutTitleAccent: loc.about?.titleAccent ?? initialPage.aboutTitleAccent,
      aboutParagraphs: loc.about?.paragraphs?.length ? loc.about.paragraphs : initialPage.aboutParagraphs,
      conditions: loc.conditions?.length ? loc.conditions : initialPage.conditions,
      steps: loc.steps?.length ? loc.steps : initialPage.steps,
      faqs: loc.faqs?.length ? loc.faqs : initialPage.faqs,
    };
  })();

  const trustItems = page.trustItems?.length
    ? page.trustItems
    : [
        'Direct Insurance Billing',
        'Zero Out-of-Pocket for Eligible Cases',
        'Same-Day Appointments',
        'Board-Certified Injury Specialists',
      ];

  const stats = page.stats?.length
    ? page.stats
    : [
        { value: '30+', label: 'Locations' },
        { value: '100%', label: 'Claim Support' },
        { value: '24hr', label: 'Fast Scheduling' },
      ];

  return (
    <DetailPageView
      formTitle="Verify Coverage & Book"
      seo={{
        title: page.title,
        description: page.description,
        keywords: page.keywords || '',
        canonical: page.canonical || '',
        noIndex: Boolean(page.noIndex),
        schemaJson: page.schemaJson || '',
        path: `/${page.slug}/`,
        image: page.ogImage || page.heroImage,
      }}
      hero={{
        badge: page.badge || 'Insurance Coverage',
        titlePrefix: page.heroTitlePrefix || page.h1 || page.title,
        titleAccent: page.heroTitleAccent || '',
        titleSuffix: page.heroTitleSuffix || '',
        lead: page.heroLead || page.description,
        bgImage: page.heroImage || '/assets/hero/ljablcjsfd-ca.webp',
        secondaryCtaLabel: 'Covered Cases',
      }}
      trustItems={trustItems}
      about={{
        badge: page.aboutBadge || 'Insurance & Coverage',
        titlePrefix: page.aboutTitlePrefix || page.h1,
        titleAccent: page.aboutTitleAccent || '',
        paragraphs: page.aboutParagraphs || [],
        image: page.aboutImage || page.heroImage || '/assets/specialties/pain-management-1024x683.png',
        imageTag: 'Direct Insurance Billing',
        calloutTitle: '100%',
        calloutSub: "Claims & Billing Support Included • No Surprise Bills",
      }}
      conditions={{
        eyebrow: 'Insurance Coverage',
        titlePrefix: page.conditionsTitlePrefix || 'Covered Cases &',
        titleAccent: page.conditionsTitleAccent || 'Conditions',
        items: page.conditions || [],
      }}
      steps={{
        eyebrow: 'How It Works',
        titlePrefix: page.stepsTitlePrefix || 'How Claims & Care',
        titleAccent: page.stepsTitleAccent || 'Work',
        items: page.steps || [],
      }}
      stats={stats}
      faqs={page.faqs || []}
    />
  );
}
