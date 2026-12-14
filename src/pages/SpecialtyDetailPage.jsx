import { useEffect, useState } from 'react';
import DetailPageView from '../components/DetailPageView';
import { publicApi } from '../services/publicApi';

export default function SpecialtyDetailPage({ page: initialPage }) {
  const [liveDoc, setLiveDoc] = useState(null);

  useEffect(() => {
    let active = true;
    publicApi
      .getPageContent(initialPage.slug)
      .then((doc) => {
        if (active && doc) setLiveDoc(doc);
      })
      .catch(() => {
        if (active) setLiveDoc(null);
      });
    return () => {
      active = false;
    };
  }, [initialPage.slug]);

  const s = liveDoc?.sections || {};
  const page = liveDoc
    ? {
        ...initialPage,
        title: liveDoc.seo?.title || liveDoc.title || initialPage.title,
        description: liveDoc.seo?.description || s.heroLead || initialPage.description,
        keywords: liveDoc.seo?.keywords || '',
        canonical: liveDoc.seo?.canonical || '',
        noIndex: Boolean(liveDoc.seo?.noIndex),
        schemaJson: liveDoc.seo?.schemaJson || '',
        badge: s.badge || initialPage.badge,
        heroTitlePrefix: s.heroTitlePrefix ?? initialPage.heroTitlePrefix,
        heroTitleAccent: s.heroTitleAccent ?? initialPage.heroTitleAccent,
        heroTitleSuffix: s.heroTitleSuffix ?? initialPage.heroTitleSuffix,
        heroLead: s.heroLead || initialPage.heroLead,
        heroBgImage: s.heroBgImage || initialPage.heroBgImage,
        trustItems: s.trustItems?.length ? s.trustItems : initialPage.trustItems,
        aboutBadge: s.aboutBadge || initialPage.aboutBadge,
        aboutTitlePrefix: s.aboutTitlePrefix ?? initialPage.aboutTitlePrefix,
        aboutTitleAccent: s.aboutTitleAccent ?? initialPage.aboutTitleAccent,
        aboutParagraphs: s.aboutParagraphs?.length ? s.aboutParagraphs : initialPage.aboutParagraphs,
        aboutImage: s.aboutImage || initialPage.aboutImage,
        aboutImageTag: s.aboutImageTag ?? initialPage.aboutImageTag,
        aboutCalloutTitle: s.aboutCalloutTitle ?? initialPage.aboutCalloutTitle,
        aboutCalloutSub: s.aboutCalloutSub ?? initialPage.aboutCalloutSub,
        conditionsTitlePrefix: s.conditionsTitlePrefix ?? initialPage.conditionsTitlePrefix,
        conditionsTitleAccent: s.conditionsTitleAccent ?? initialPage.conditionsTitleAccent,
        conditions: s.conditions?.length ? s.conditions : initialPage.conditions,
        stepsTitlePrefix: s.stepsTitlePrefix ?? initialPage.stepsTitlePrefix,
        stepsTitleAccent: s.stepsTitleAccent ?? initialPage.stepsTitleAccent,
        steps: s.steps?.length ? s.steps : initialPage.steps,
        stats: s.stats?.length ? s.stats : initialPage.stats,
        faqs: s.faqs?.length ? s.faqs : initialPage.faqs,
      }
    : initialPage;

  return (
    <DetailPageView
      formTitle="Find Care Near You"
      seo={{
        title: page.title,
        description: page.description,
        keywords: page.keywords || '',
        canonical: page.canonical || '',
        noIndex: Boolean(page.noIndex),
        schemaJson: page.schemaJson || '',
        path: `/${page.slug}/`,
        image: liveDoc?.seo?.ogImage || page.aboutImage,
      }}
      hero={{
        badge: page.badge,
        titlePrefix: page.heroTitlePrefix,
        titleAccent: page.heroTitleAccent,
        titleSuffix: page.heroTitleSuffix,
        lead: page.heroLead,
        bgImage: page.heroBgImage,
        secondaryCtaLabel: 'View Condition',
      }}
      trustItems={page.trustItems}
      about={{
        badge: page.aboutBadge || 'About This Specialty',
        titlePrefix: page.aboutTitlePrefix,
        titleAccent: page.aboutTitleAccent,
        paragraphs: page.aboutParagraphs,
        image: page.aboutImage,
        imageTag: page.aboutImageTag,
        calloutTitle: page.aboutCalloutTitle,
        calloutSub: page.aboutCalloutSub,
      }}
      conditions={{
        eyebrow: 'Conditions We Treat',
        titlePrefix: page.conditionsTitlePrefix,
        titleAccent: page.conditionsTitleAccent,
        items: page.conditions,
      }}
      steps={{
        eyebrow: 'How It Works',
        titlePrefix: page.stepsTitlePrefix,
        titleAccent: page.stepsTitleAccent,
        items: page.steps,
      }}
      stats={page.stats}
      faqs={page.faqs}
    />
  );
}
