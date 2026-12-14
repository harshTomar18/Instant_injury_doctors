import { useEffect, useState } from 'react';
import DetailPageView from '../components/DetailPageView';
import { publicApi } from '../services/publicApi';

export default function LandingPage({ page: initialPage }) {
  const [liveDoc, setLiveDoc] = useState(null);
  const [related, setRelated] = useState([]);

  useEffect(() => {
    let active = true;
    publicApi
      .getLocationBySlug(initialPage.slug)
      .then((doc) => {
        if (active && doc) setLiveDoc(doc);
      })
      .catch(() => {
        if (active) setLiveDoc(null);
      });

    publicApi
      .getLocationPages({ limit: 6 })
      .then((res) => {
        if (active && Array.isArray(res?.data)) {
          setRelated(res.data.filter((p) => p.slug !== initialPage.slug).slice(0, 3));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [initialPage.slug]);

  const page = liveDoc
    ? {
        ...initialPage,
        title: liveDoc.seo?.title || initialPage.title,
        description: liveDoc.seo?.description || initialPage.description,
        keywords: liveDoc.seo?.keywords || '',
        canonical: liveDoc.seo?.canonical || '',
        noIndex: Boolean(liveDoc.seo?.noIndex),
        schemaJson: liveDoc.seo?.schemaJson || '',
        ogImage: liveDoc.seo?.ogImage || liveDoc.hero?.image || initialPage.heroImage,
        badge: liveDoc.hero?.badge || initialPage.badge,
        heroTitlePrefix: liveDoc.hero?.h1 || initialPage.heroTitle || initialPage.h1,
        heroLead: liveDoc.hero?.lead || initialPage.heroLead,
        heroImage: liveDoc.hero?.image || initialPage.heroImage,
        group: liveDoc.group || initialPage.group,
        trustItems: liveDoc.trustItems?.length ? liveDoc.trustItems : initialPage.trustItems,
        aboutTitlePrefix: liveDoc.about?.titlePrefix || initialPage.aboutTitlePrefix || initialPage.aboutHeading || initialPage.h1,
        aboutTitleAccent: liveDoc.about?.titleAccent ?? initialPage.aboutTitleAccent ?? '',
        aboutHtml: liveDoc.about?.aboutHtml || '',
        aboutParagraphs: liveDoc.about?.paragraphs?.length
          ? liveDoc.about.paragraphs
          : initialPage.aboutParagraphs || [],
        conditions: liveDoc.conditions?.length ? liveDoc.conditions : initialPage.conditions || [],
        steps: liveDoc.steps?.length ? liveDoc.steps : initialPage.steps || [],
        faqs: liveDoc.faqs?.length ? liveDoc.faqs : initialPage.faqs || [],
      }
    : initialPage;

  const blockParagraphs =
    !page.aboutHtml && (!page.aboutParagraphs || page.aboutParagraphs.length === 0) && Array.isArray(page.blocks)
      ? page.blocks.filter((b) => b.tag !== 'h1' && b.text !== page.h1).map((b) => b.text)
      : page.aboutParagraphs || [];

  return (
    <DetailPageView
      formTitle="Find Care Near You"
      seo={{
        title: page.title || page.h1,
        description: page.description,
        keywords: page.keywords || '',
        canonical: page.canonical || '',
        noIndex: Boolean(page.noIndex),
        schemaJson: page.schemaJson || '',
        path: `/${page.slug}/`,
        image: page.ogImage || page.heroImage || '/assets/specialties/pain-management-1024x683.png',
      }}
      hero={{
        badge: page.badge || page.group || 'Accident & Injury Care',
        titlePrefix: page.heroTitlePrefix || page.heroTitle || page.h1,
        titleAccent: page.heroTitleAccent || '',
        lead: page.heroLead || page.description,
        bgImage: page.heroImage || '/assets/hero/ljablcjsfd-ca.webp',
        secondaryCtaLabel: 'View Conditions',
      }}
      trustItems={page.trustItems}
      about={{
        badge: 'About This Location',
        titlePrefix: page.aboutTitlePrefix || page.aboutHeading || page.h1,
        titleAccent: page.aboutTitleAccent || '',
        html: page.aboutHtml || '',
        paragraphs: blockParagraphs,
        image: page.heroImage || '/assets/specialties/pain-management-1024x683.png',
        imageTag: page.group || 'Same-Day Clinic',
        calloutTitle: '4.9 ★',
        calloutSub: "Same-Day Injury Appointments • Workers' Comp & No-Fault",
      }}
      conditions={{
        eyebrow: 'Injuries & Care',
        titlePrefix: 'Conditions We',
        titleAccent: 'Treat',
        items: page.conditions || [],
      }}
      steps={{
        eyebrow: 'How It Works',
        titlePrefix: 'Your Path to',
        titleAccent: 'Recovery',
        items: page.steps || [],
      }}
      stats={page.stats}
      faqs={page.faqs || []}
      related={{
        heading: 'Related Injury Care Locations',
        items: related,
      }}
    />
  );
}
