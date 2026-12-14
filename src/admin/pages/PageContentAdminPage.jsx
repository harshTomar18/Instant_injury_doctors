import { useEffect, useState } from 'react';
import {
  Code2,
  ExternalLink,
  Globe,
  HelpCircle,
  LayoutTemplate,
  Link2,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ACCEPTED_INSURANCES,
  HERO_STATS,
  INJURIES_BY_BODY_AREA,
  TESTIMONIALS,
  WHY_CHOOSE_US,
} from '../../data/homepage';
import { SPECIALTIES } from '../../data/specialties';
import { SPECIALTY_PAGES } from '../../data/specialtyPages';
import { adminApi } from '../../services/adminApi';
import { useSite } from '../../context/siteHook';
import { generatePageSeoAndSchema } from '../utils/seoGenerator';

const DEFAULT_HOME_SECTIONS = {
  hero: {
    badge: 'NY · NJ | Same Day Appointments',
    headlineWhite: 'Injured in an',
    headlineTeal: 'Accident?',
    headlineLine2White: 'Get Expert Care',
    headlineLine2Teal: 'Today',
    lead: 'Get seen by board certified specialists with same day appointments across 30+ locations. Whether you need a Car Accident Doctor, an Auto Injury Specialist, or care for a workplace injury, our team helps you get the right treatment while we handle the insurance paperwork and billing.',
    ctaLabel: 'Book Appointment',
    bgImage: '/assets/hero/ljablcjsfd-ca.webp',
  },
  heroStats: HERO_STATS,
  acceptedInsurances: ACCEPTED_INSURANCES,
  specialties: SPECIALTIES,
  injuriesByBodyArea: INJURIES_BY_BODY_AREA,
  whyChooseUs: WHY_CHOOSE_US,
  testimonials: TESTIMONIALS,
  cta: {
    title: 'Ready to Start Your Recovery?',
    description:
      'Same-day appointments are available. Whether you were hurt in a car accident, injured at work, or hurt in a slip & fall, take the first step toward expert care today.',
  },
};

const DEFAULT_ABOUT_SECTIONS = {
  heroBadge: 'Know More',
  heroTitle: 'About Us',
  heroSubtitle:
    "Since 2009, we've built a trusted network of specialists dedicated to helping injury victims recover faster — with compassion, expertise, and zero red tape.",
  missionBadge: 'Our Mission',
  missionHeading: 'We Exist to Get You Back on Your Feet',
  missionPara1:
    "Instant Injury Doctor was founded to eliminate barriers injury victims face when seeking specialist care — same-day access, Workers' Comp and No-Fault expertise, board-certified specialists across 30+ locations.",
  missionPara2:
    "We believe that excellent injury care should be immediate, compassionate, and stress-free. You've already been through enough.",
  missionImage: '/assets/about/We-Exist-to-Get-You-Back-on-Your-Feet.png',
  ratingScore: '4.9',
  ratingLabel: 'Average Rating',
  missionPillars: [
    {
      title: 'Same-Day Appointments',
      description: 'Injury victims get priority — seen when you need it most.',
    },
    {
      title: 'Board-Certified Specialists',
      description: 'Every provider is credentialed and dedicated to injury recovery.',
    },
    {
      title: 'We Handle the Paperwork',
      description: "Workers' Comp and No-Fault billing managed by our expert team.",
    },
  ],
  stripTitle: 'Ready to Experience the Difference?',
  stripSubtitle: 'Same-day appointments. No out-of-pocket cost for most cases.',
  stripCtaLabel: 'Book Appointment',
  valuesBadge: 'Our Values',
  valuesTitle: 'What We Stand For',
  valuesSubtitle:
    'Comprehensive injury treatment from board-certified specialists with decades of combined experience.',
  values: [
    {
      title: 'Compassion First',
      description:
        'We treat every patient as a person — not a case number. Empathy drives every interaction.',
      image: '/assets/about/Compassion-First.png',
    },
    {
      title: 'Clinical Excellence',
      description:
        'Only board-certified, credentialed specialists join our network — no exceptions.',
      image: '/assets/about/Clinical-Excellence.png',
    },
    {
      title: 'Speed & Access',
      description:
        "Injury care can't wait. Same-day appointments are our standard, not an exception.",
      image: '/assets/about/Speed-Access.png',
    },
    {
      title: 'Integrity & Transparency',
      description:
        'We are honest about treatment plans, costs, and expectations. No surprises — ever.',
      image: '/assets/about/Integrity-Transparency.png',
    },
    {
      title: 'Community Partnership',
      description:
        'We partner with attorneys, employers, and organizations to ensure every victim gets care.',
      image: '/assets/about/Community-Partnership.png',
    },
    {
      title: 'Results-Driven Care',
      description:
        'We measure success by your recovery — functional milestones, reduced pain, return to life.',
      image: '/assets/about/Results-Driven-Care.png',
    },
  ],
  accreditationsTitle: 'Accreditations & Affiliations',
  accreditations: [
    'NYS Dept. of Health Certified',
    'ABPM Board Certified',
    "Workers' Comp Board Authorized",
    'No-Fault Insurance Approved',
    'Medicare & Medicaid Provider',
    'HIPAA Compliant',
  ],
};

const DEFAULT_SPECIALTY_SECTIONS = {
  heroTitle: 'Our Medical Specialties',
  heroSubtitle:
    'Coordinated multidisciplinary injury care tailored to auto accidents, workplace injuries, and acute musculoskeletal pain.',
  specialties: SPECIALTIES,
  locationsTitle: 'Explore Care by Location & Case Type',
  locationsSubtitle:
    "Find specialized No-Fault, Workers' Compensation, and injury clinics near you.",
};

const DEFAULT_CONTACT_SECTIONS = {
  heroBadge: 'Connect with Us',
  heroTitle: 'Contact Us',
  heroSubtitle:
    'Have a question? Our friendly team is ready to help you Monday through Friday, 8:30 AM to 6 PM.',
  infoTitle: 'Contact Information',
  followTitle: 'Follow Us',
  formBadge: 'Connect with Us',
  formTitle: 'Send Us a Message',
  formSubtitle: "We'll get back to you within one business day.",
};

const DEFAULT_PROVIDERS_SECTIONS = {
  heroTitle: 'Meet Our Providers',
  heroSubtitle:
    'Board-certified specialists committed to delivering the highest quality injury care across NY, NJ, and CT.',
};

const DEFAULT_LOCATIONS_HUB_SECTIONS = {
  heroTitle: 'Our Injury Care Locations',
  heroSubtitle:
    "Find same-day No-Fault, Workers' Compensation, and accident injury specialists across NY, NJ, and CT.",
  gridTitle: 'Explore Clinics by Location & Case Type',
  gridSubtitle:
    'Select a borough, city, or injury specialty location below to view accepted insurance, doctors, and same-day availability.',
};

const DEFAULT_BLOGS_SECTIONS = {
  heroTitle: 'Injury Care & Recovery Blog',
  heroSubtitle:
    "Expert guidance on accident recovery, Workers' Compensation, No-Fault care, and choosing the right specialist.",
};

const DEFAULT_APPOINTMENT_SECTIONS = {
  heroTitle: 'Request An Appointment',
  heroSubtitle:
    'Need an appointment? Complete the form below and our care coordinator will match you with a local specialist today.',
  formTitle: 'Need an Appointment?',
  formSubtitle: 'Same-day appointments available across NY, NJ, and CT.',
  nextStepsTitle: 'What Happens Next?',
  nextSteps: [
    'We verify your nearest clinic location and preferred appointment time.',
    "Our team confirms No-Fault, Workers' Comp, or insurance coverage.",
    'You receive same-day or next-day confirmation with your specialist.',
  ],
};

const DEFAULT_THANKYOU_SECTIONS = {
  heroTitle: 'Thank You',
  heroSubtitle:
    'Your request has been received. A care coordinator from Instant Injury Doctors will contact you shortly to confirm your appointment and insurance details.',
};

const HOME_TABS = [
  { id: 'hero', label: '1. Hero & Stats' },
  { id: 'specialties', label: '2. Insurances & Specialties' },
  { id: 'injuries', label: '3. Injuries & Why Us' },
  { id: 'testimonials', label: '4. Testimonials & CTA' },
];

const SPECIALTY_SLUG_SET = new Set(SPECIALTY_PAGES.map((sp) => sp.slug));

function getDefaultSpecDetail(slug) {
  const sp = SPECIALTY_PAGES.find((p) => p.slug === slug) || SPECIALTY_PAGES[0];
  return {
    isSpecialty: true,
    badge: sp?.badge || 'Specialty Care',
    heroTitlePrefix: sp?.heroTitlePrefix || '',
    heroTitleAccent: sp?.heroTitleAccent || '',
    heroTitleSuffix: sp?.heroTitleSuffix || '',
    heroLead: sp?.heroLead || '',
    heroBgImage: sp?.heroBgImage || '/assets/hero/ljablcjsfd-ca.webp',
    trustItems: sp?.trustItems || [
      'Same-Day Appointments',
      'Board-Certified Specialists',
      "Workers' Comp & No-Fault",
      '30+ Tri-State Locations',
    ],
    aboutBadge: sp?.aboutBadge || 'About This Specialty',
    aboutTitlePrefix: sp?.aboutTitlePrefix || '',
    aboutTitleAccent: sp?.aboutTitleAccent || '',
    aboutParagraphs: sp?.aboutParagraphs || [],
    aboutImage: sp?.aboutImage || '/assets/specialties/pain-management-1024x683.png',
    aboutImageTag: sp?.aboutImageTag || 'Specialty Care',
    aboutCalloutTitle: sp?.aboutCalloutTitle || 'Same-Day Appointments',
    aboutCalloutSub: sp?.aboutCalloutSub || "Workers' Comp & No-Fault",
    conditionsTitlePrefix: sp?.conditionsTitlePrefix || 'Conditions We',
    conditionsTitleAccent: sp?.conditionsTitleAccent || 'Treat',
    conditions: sp?.conditions || [],
    stepsTitlePrefix: sp?.stepsTitlePrefix || 'Your Path to',
    stepsTitleAccent: sp?.stepsTitleAccent || 'Recovery',
    steps: sp?.steps || [],
    stats: sp?.stats || [
      { value: '30+', label: 'Locations' },
      { value: '98%', label: 'Satisfaction' },
      { value: '24hr', label: 'Scheduling' },
    ],
    faqs: sp?.faqs || [],
  };
}

const PAGE_META = {
  home: { title: 'Homepage', path: '/' },
  'about-us': { title: 'About Us', path: '/about-us/' },
  specialty: { title: 'Specialty Hub', path: '/specialty/' },
  locations: { title: 'Locations Hub', path: '/locations/' },
  providers: { title: 'Providers', path: '/providers/' },
  blogs: { title: 'Blogs', path: '/blogs/' },
  'contact-us': { title: 'Contact Us', path: '/contact-us/' },
  'request-an-appointment': { title: 'Request An Appointment', path: '/request-an-appointment/' },
  'thank-you': { title: 'Thank You', path: '/thank-you/' },
};

const INSURANCE_EXCLUDED_SLUGS = new Set([
  'workers-compensation-doctors-new-york',
  'no-fault-doctor',
]);

const INTERNAL_LINK_OPTIONS = [
  { label: 'Homepage (/)', url: '/' },
  { label: 'About Us (/about-us/)', url: '/about-us/' },
  { label: 'Specialty Hub (/specialty/)', url: '/specialty/' },
  { label: 'Pain Management (/pain-management-specialists/)', url: '/pain-management-specialists/' },
  { label: 'Physical Therapy (/physical-performance-therapy/)', url: '/physical-performance-therapy/' },
  { label: 'Orthopedics (/orthopedic-treatment/)', url: '/orthopedic-treatment/' },
  { label: 'Chiropractic (/chiropractic-care-new-york-ny/)', url: '/chiropractic-care-new-york-ny/' },
  { label: 'Providers (/providers/)', url: '/providers/' },
  { label: 'Blogs (/blogs/)', url: '/blogs/' },
  { label: 'Contact Us (/contact-us/)', url: '/contact-us/' },
  { label: 'Request An Appointment (/request-an-appointment/)', url: '/request-an-appointment/' },
];

const PAGE_LABELS = {
  home: 'Home (/)',
  'about-us': 'About Us (/about-us/)',
  specialty: 'Specialty Hub (/specialty/)',
  locations: 'Locations Hub (/locations/)',
  providers: 'Providers (/providers/)',
  blogs: 'Blogs (/blogs/)',
  'contact-us': 'Contact Us (/contact-us/)',
  'request-an-appointment': 'Request An Appointment (/request-an-appointment/)',
  'thank-you': 'Thank You (/thank-you/)',
};

const ALL_PAGE_SLUGS = Object.keys(PAGE_LABELS);

const DEFAULT_META_BY_SLUG = {
  locations: {
    title: 'Locations - Instant Injury Doctor',
    seoTitle: 'Locations - Instant Injury Doctor',
    seoDesc:
      'Browse all 30+ Instant Injury Doctors clinic locations across New York, Manhattan, Brooklyn, Queens, The Bronx, Staten Island, and Long Island.',
  },
  providers: {
    title: 'Providers - Instant Injury Doctor',
    seoTitle: 'Providers - Instant Injury Doctor',
    seoDesc:
      'Browse 48+ verified, board-certified pain management specialists, chiropractors, orthopedic doctors, and physical therapists across NY, NJ, and CT.',
  },
  blogs: {
    title: 'Blogs - Instant Injury Doctor',
    seoTitle: 'Blogs - Instant Injury Doctor',
    seoDesc:
      "Medical guides and recovery resources on pain management, chiropractic care, orthopedics, physical therapy, No-Fault, and Workers' Compensation.",
  },
  'request-an-appointment': {
    title: 'Request An Appointment - Instant Injury Doctor',
    seoTitle: 'Request An Appointment - Instant Injury Doctor',
    seoDesc:
      'Request a same-day or next-day appointment with a board-certified accident & injury doctor in NY, NJ, or CT.',
  },
  'thank-you': {
    title: 'Thank You - Instant Injury Doctor',
    seoTitle: 'Thank You - Instant Injury Doctor',
    seoDesc:
      'Thank you for contacting Instant Injury Doctors. Our care coordination team will reach out shortly.',
  },
};

export default function PageContentAdminPage() {
  const { settings } = useSite();
  const [pages, setPages] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('home');
  const [activeTab, setActiveTab] = useState('content');
  const [homeTab, setHomeTab] = useState('hero');
  const [isPublished, setIsPublished] = useState(true);
  const [pageFaqs, setPageFaqs] = useState([]);
  const [linkPickerIdx, setLinkPickerIdx] = useState(null);
  const [title, setTitle] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDesc, setSeoDesc] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');
  const [seoCanonical, setSeoCanonical] = useState('');
  const [seoOgImage, setSeoOgImage] = useState('');
  const [seoNoIndex, setSeoNoIndex] = useState(false);
  const [schemaJson, setSchemaJson] = useState('');
  const [homeSections, setHomeSections] = useState(DEFAULT_HOME_SECTIONS);
  const [aboutSections, setAboutSections] = useState(DEFAULT_ABOUT_SECTIONS);
  const [specSections, setSpecSections] = useState(DEFAULT_SPECIALTY_SECTIONS);
  const [contactSections, setContactSections] = useState(DEFAULT_CONTACT_SECTIONS);
  const [providersSections, setProvidersSections] = useState(DEFAULT_PROVIDERS_SECTIONS);
  const [locationsHubSections, setLocationsHubSections] = useState(DEFAULT_LOCATIONS_HUB_SECTIONS);
  const [blogsSections, setBlogsSections] = useState(DEFAULT_BLOGS_SECTIONS);
  const [appointmentSections, setAppointmentSections] = useState(DEFAULT_APPOINTMENT_SECTIONS);
  const [thankYouSections, setThankYouSections] = useState(DEFAULT_THANKYOU_SECTIONS);
  const [specDetailSections, setSpecDetailSections] = useState(() => getDefaultSpecDetail('pain-management-specialists'));
  const [msg, setMsg] = useState('');
  const [uploadingKey, setUploadingKey] = useState('');

  const hydratePage = (pg) => {
    const defMeta = DEFAULT_META_BY_SLUG[pg.slug] || {};
    setTitle(pg.title || defMeta.title || '');
    setSeoTitle(pg.seo?.title || defMeta.seoTitle || '');
    setSeoDesc(pg.seo?.description || defMeta.seoDesc || '');
    setSeoKeywords(pg.seo?.keywords || '');
    setSeoCanonical(pg.seo?.canonical || '');
    setSeoOgImage(pg.seo?.ogImage || '');
    setSeoNoIndex(Boolean(pg.seo?.noIndex));
    setSchemaJson(pg.seo?.schemaJson || '');
    setIsPublished(pg.isPublished !== false);
    const s = pg.sections || {};
    setPageFaqs(Array.isArray(s.faqs) ? s.faqs : []);

    if (pg.slug === 'home') {
      setHomeSections({
        hero: { ...DEFAULT_HOME_SECTIONS.hero, ...(s.hero || {}) },
        heroStats: s.heroStats?.length ? s.heroStats : DEFAULT_HOME_SECTIONS.heroStats,
        acceptedInsurances: s.acceptedInsurances?.length
          ? s.acceptedInsurances
          : DEFAULT_HOME_SECTIONS.acceptedInsurances,
        specialties: s.specialties?.length ? s.specialties : DEFAULT_HOME_SECTIONS.specialties,
        injuriesByBodyArea: s.injuriesByBodyArea?.length
          ? s.injuriesByBodyArea
          : DEFAULT_HOME_SECTIONS.injuriesByBodyArea,
        whyChooseUs: s.whyChooseUs?.length ? s.whyChooseUs : DEFAULT_HOME_SECTIONS.whyChooseUs,
        testimonials: s.testimonials?.length ? s.testimonials : DEFAULT_HOME_SECTIONS.testimonials,
        cta: { ...DEFAULT_HOME_SECTIONS.cta, ...(s.cta || {}) },
      });
    } else if (pg.slug === 'about-us') {
      setAboutSections({
        ...DEFAULT_ABOUT_SECTIONS,
        ...s,
        missionPillars: s.missionPillars?.length
          ? s.missionPillars
          : DEFAULT_ABOUT_SECTIONS.missionPillars,
        values: s.values?.length ? s.values : DEFAULT_ABOUT_SECTIONS.values,
        accreditations: s.accreditations?.length
          ? s.accreditations
          : DEFAULT_ABOUT_SECTIONS.accreditations,
      });
    } else if (pg.slug === 'specialty') {
      setSpecSections({
        ...DEFAULT_SPECIALTY_SECTIONS,
        ...s,
        specialties: s.specialties?.length ? s.specialties : DEFAULT_SPECIALTY_SECTIONS.specialties,
      });
    } else if (pg.slug === 'contact-us') {
      setContactSections({ ...DEFAULT_CONTACT_SECTIONS, ...s });
    } else if (pg.slug === 'providers') {
      setProvidersSections({ ...DEFAULT_PROVIDERS_SECTIONS, ...s });
    } else if (pg.slug === 'locations') {
      setLocationsHubSections({ ...DEFAULT_LOCATIONS_HUB_SECTIONS, ...s });
    } else if (pg.slug === 'blogs') {
      setBlogsSections({ ...DEFAULT_BLOGS_SECTIONS, ...s });
    } else if (pg.slug === 'request-an-appointment') {
      setAppointmentSections({
        ...DEFAULT_APPOINTMENT_SECTIONS,
        ...s,
        nextSteps: s.nextSteps?.length ? s.nextSteps : DEFAULT_APPOINTMENT_SECTIONS.nextSteps,
      });
    } else if (pg.slug === 'thank-you') {
      setThankYouSections({ ...DEFAULT_THANKYOU_SECTIONS, ...s });
    } else if (SPECIALTY_SLUG_SET.has(pg.slug) || s.isSpecialty) {
      const defSpec = getDefaultSpecDetail(pg.slug);
      setSpecDetailSections({
        ...defSpec,
        ...s,
        isSpecialty: true,
        trustItems: s.trustItems?.length ? s.trustItems : defSpec.trustItems,
        aboutParagraphs: s.aboutParagraphs?.length ? s.aboutParagraphs : defSpec.aboutParagraphs,
        conditions: s.conditions?.length ? s.conditions : defSpec.conditions,
        steps: s.steps?.length ? s.steps : defSpec.steps,
        stats: s.stats?.length ? s.stats : defSpec.stats,
      });
      if (!s.faqs?.length && defSpec.faqs?.length) {
        setPageFaqs(defSpec.faqs);
      }
      if (!pg.title && SPECIALTY_SLUG_SET.has(pg.slug)) {
        const sp = SPECIALTY_PAGES.find((p) => p.slug === pg.slug);
        if (sp) {
          setTitle(sp.title);
          setSeoTitle(sp.title);
          setSeoDesc(sp.description);
        }
      }
    }
  };

  useEffect(() => {
    adminApi.listPageContents().then((list) => {
      setPages(list || []);
      const first = list?.find((p) => p.slug === 'home') || list?.[0];
      if (first) {
        setSelectedSlug(first.slug);
        hydratePage(first);
      }
    });
  }, []);

  const handleSelect = (slug) => {
    setSelectedSlug(slug);
    const pg = pages.find((p) => p.slug === slug) || { slug, title: PAGE_LABELS[slug] || slug, sections: {}, seo: {} };
    hydratePage(pg);
    setMsg('');
  };

  const uploadImage = async (file, key, onUrl) => {
    if (!file) return;
    setUploadingKey(key);
    try {
      const media = await adminApi.uploadMedia(file, key);
      onUrl(media.url);
    } finally {
      setUploadingKey('');
    }
  };

  const generateSchema = async () => {
    const payload = {
      type: 'page',
      slug: selectedSlug,
      title: seoTitle || title,
      description: seoDesc,
      image: seoOgImage,
      faqs: pageFaqs,
    };
    let generated;
    try {
      generated = await adminApi.generateSeo(payload);
    } catch {
      generated = generatePageSeoAndSchema({ ...payload, site: settings });
    }
    if (!seoCanonical) setSeoCanonical(generated.canonical);
    if (!seoKeywords) setSeoKeywords(generated.keywords);
    setSchemaJson(generated.schemaJson);
    setMsg(`Server-generated Canonical, Keywords & Schema JSON-LD for "${selectedSlug}".`);
  };

  const handleSyncAllSeo = async () => {
    setMsg('');
    try {
      const res = await adminApi.syncAllSeo();
      setMsg(`Synced SEO, Canonical, Keywords & Schema on server for ${res.updatedCount} pages!`);
    } catch (err) {
      setMsg(err.response?.data?.message || err.message || 'Server SEO sync failed');
    }
  };

  const handleSave = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    setMsg('');
    try {
      let payloadSections = {};
      if (selectedSlug === 'home') payloadSections = homeSections;
      else if (selectedSlug === 'about-us') payloadSections = aboutSections;
      else if (selectedSlug === 'specialty') payloadSections = specSections;
      else if (selectedSlug === 'contact-us') payloadSections = contactSections;
      else if (selectedSlug === 'providers') payloadSections = providersSections;
      else if (selectedSlug === 'locations') payloadSections = locationsHubSections;
      else if (selectedSlug === 'blogs') payloadSections = blogsSections;
      else if (selectedSlug === 'request-an-appointment') payloadSections = appointmentSections;
      else if (selectedSlug === 'thank-you') payloadSections = thankYouSections;
      else if (isSpecialtyDetail) payloadSections = { ...specDetailSections, isSpecialty: true };

      payloadSections = { ...payloadSections, faqs: pageFaqs };

      const updated = await adminApi.savePageContent(selectedSlug, {
        title,
        isPublished,
        sections: payloadSections,
        seo: {
          title: seoTitle,
          description: seoDesc,
          keywords: seoKeywords,
          canonical: seoCanonical,
          ogImage: seoOgImage,
          noIndex: seoNoIndex,
          schemaJson,
        },
      });
      setPages((prev) => {
        const exists = prev.some((p) => p.slug === selectedSlug);
        return exists
          ? prev.map((p) => (p.slug === selectedSlug ? updated : p))
          : [...prev, updated];
      });
      setMsg(`Saved "${selectedSlug}" (version ${updated.version}). Live website updated!`);
    } catch (err) {
      setMsg(err.response?.data?.message || err.message || 'Save failed');
    }
  };

  const isHome = selectedSlug === 'home';
  const isSpecialtyDetail =
    SPECIALTY_SLUG_SET.has(selectedSlug) || Boolean(specDetailSections?.isSpecialty && !['home', 'about-us', 'specialty', 'contact-us', 'providers', 'blogs', 'request-an-appointment', 'thank-you'].includes(selectedSlug));
  const allSlugs = Array.from(
    new Set([
      ...ALL_PAGE_SLUGS,
      ...pages
        .filter(
          (p) =>
            !p.sections?.isSpecialty &&
            !p.sections?.isInsurance &&
            !SPECIALTY_SLUG_SET.has(p.slug) &&
            !INSURANCE_EXCLUDED_SLUGS.has(p.slug)
        )
        .map((p) => p.slug),
    ])
  );
  const currentMeta = PAGE_META[selectedSlug] || {
    title: title || selectedSlug,
    path: selectedSlug === 'home' ? '/' : `/${selectedSlug}/`,
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Page Content &amp; SEO Manager</h1>
          <p>Select any page below to edit its SEO, page sections, FAQs, and JSON-LD schema.</p>
        </div>
        <button type="button" className="btn btn-outline-teal btn-sm" onClick={handleSyncAllSeo}>
          <Code2 size={15} />
          <span>Sync All Pages SEO (Server)</span>
        </button>
      </div>

      <div className="cms-page-bar">
        {allSlugs.map((slug) => {
          const meta = PAGE_META[slug] || {
            title: slug,
            path: slug === 'home' ? '/' : `/${slug}/`,
          };
          const active = selectedSlug === slug;
          return (
            <button
              key={slug}
              type="button"
              className={`cms-page-pill${active ? ' is-active' : ''}`}
              onClick={() => handleSelect(slug)}
            >
              <Globe size={16} className={active ? 'text-teal' : ''} style={{ flexShrink: 0 }} />
              <div>
                <div className="cms-page-pill__title">{meta.title}</div>
                <div className="cms-page-pill__slug">{meta.path}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="admin-card">
        <div className="cms-tabs-nav">
          <button
            type="button"
            className={`cms-tab-btn${activeTab === 'seo' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('seo')}
          >
            <Globe size={15} />
            <span>1. Google SEO &amp; Meta</span>
          </button>
          <button
            type="button"
            className={`cms-tab-btn${activeTab === 'content' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('content')}
          >
            <LayoutTemplate size={15} />
            <span>2. {currentMeta.title} Content Manager</span>
          </button>
          <button
            type="button"
            className={`cms-tab-btn${activeTab === 'faqs' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('faqs')}
          >
            <HelpCircle size={15} />
            <span>3. FAQs Manager ({pageFaqs.length})</span>
          </button>
          <button
            type="button"
            className={`cms-tab-btn${activeTab === 'schema' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('schema')}
          >
            <Code2 size={15} />
            <span>4. Google Schema (JSON-LD)</span>
          </button>
        </div>

        <div className="cms-editing-bar">
          <div className="cms-editing-title">
            Editing: {currentMeta.title} ({currentMeta.path})
          </div>
          <div className="cms-editing-actions">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Status:</span>
              <span className="cms-status-pill">
                <span className={`cms-status-dot${isPublished ? '' : ' is-draft'}`} />
                <select
                  value={isPublished ? 'active' : 'draft'}
                  onChange={(e) => setIsPublished(e.target.value === 'active')}
                  style={{ border: 'none', background: 'transparent', fontWeight: 600, fontSize: 13, outline: 'none', cursor: 'pointer' }}
                >
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                </select>
              </span>
            </label>
            <a
              href={currentMeta.path}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-teal btn-sm"
            >
              <span>View Live Page</span>
              <ExternalLink size={14} />
            </a>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSave}>
              <Save size={15} />
              <span>Save All Changes</span>
            </button>
          </div>
        </div>

        {activeTab === 'content' && isHome && (
          <div className="filter-tabs" style={{ marginBottom: 18 }}>
            {HOME_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`filter-tab${homeTab === t.id ? ' is-active' : ''}`}
                style={{ padding: '7px 14px', fontSize: 13 }}
                onClick={() => setHomeTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        {msg && (
          <div
            style={{
              marginBottom: 16,
              padding: '10px 14px',
              borderRadius: 8,
              background: '#f0fdf4',
              color: '#166534',
              fontWeight: 600,
              fontSize: 13.5,
            }}
          >
            {msg}
          </div>
        )}

        <form onSubmit={handleSave} className="admin-form-grid">
          {activeTab === 'content' && (
            <>
              {isHome && homeTab === 'hero' && (
                <>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Badge</label>
                <input
                  className="admin-input"
                  value={homeSections.hero.badge}
                  onChange={(e) =>
                    setHomeSections({ ...homeSections, hero: { ...homeSections.hero, badge: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">Headline Line 1 (White)</label>
                <input
                  className="admin-input"
                  value={homeSections.hero.headlineWhite}
                  onChange={(e) =>
                    setHomeSections({ ...homeSections, hero: { ...homeSections.hero, headlineWhite: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">Headline Line 1 (Teal Accent)</label>
                <input
                  className="admin-input"
                  value={homeSections.hero.headlineTeal}
                  onChange={(e) =>
                    setHomeSections({ ...homeSections, hero: { ...homeSections.hero, headlineTeal: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">Headline Line 2 (White)</label>
                <input
                  className="admin-input"
                  value={homeSections.hero.headlineLine2White}
                  onChange={(e) =>
                    setHomeSections({ ...homeSections, hero: { ...homeSections.hero, headlineLine2White: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">Headline Line 2 (Teal Accent)</label>
                <input
                  className="admin-input"
                  value={homeSections.hero.headlineLine2Teal}
                  onChange={(e) =>
                    setHomeSections({ ...homeSections, hero: { ...homeSections.hero, headlineLine2Teal: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Description</label>
                <textarea
                  rows={3}
                  className="admin-textarea"
                  value={homeSections.hero.lead}
                  onChange={(e) =>
                    setHomeSections({ ...homeSections, hero: { ...homeSections.hero, lead: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">Hero Button Text</label>
                <input
                  className="admin-input"
                  value={homeSections.hero.ctaLabel}
                  onChange={(e) =>
                    setHomeSections({ ...homeSections, hero: { ...homeSections.hero, ctaLabel: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">Hero Background Image</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="admin-input"
                    value={homeSections.hero.bgImage}
                    onChange={(e) =>
                      setHomeSections({ ...homeSections, hero: { ...homeSections.hero, bgImage: e.target.value } })
                    }
                  />
                  <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={15} />
                    <span>{uploadingKey === 'hero-bg' ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      hidden
                      onChange={(e) =>
                        uploadImage(e.target.files?.[0], 'hero-bg', (url) =>
                          setHomeSections((p) => ({ ...p, hero: { ...p.hero, bgImage: url } }))
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Stats (3 items)</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                  {homeSections.heroStats.map((st, idx) => (
                    <div key={idx} style={{ padding: 10, border: '1px solid var(--color-border-light)', borderRadius: 8, background: '#f8fafc', display: 'grid', gap: 6 }}>
                      <input
                        className="admin-input"
                        placeholder="Value (e.g. 30+)"
                        value={st.value}
                        onChange={(e) => {
                          const next = [...homeSections.heroStats];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setHomeSections({ ...homeSections, heroStats: next });
                        }}
                      />
                      <input
                        className="admin-input"
                        placeholder="Label"
                        value={st.label}
                        onChange={(e) => {
                          const next = [...homeSections.heroStats];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setHomeSections({ ...homeSections, heroStats: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {isHome && homeTab === 'specialties' && (
            <>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Accepted Insurances &amp; Case Types</label>
                <div style={{ display: 'grid', gap: 8 }}>
                  {homeSections.acceptedInsurances.map((ins, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <input
                        className="admin-input"
                        placeholder="Title"
                        value={ins.title}
                        onChange={(e) => {
                          const next = [...homeSections.acceptedInsurances];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setHomeSections({ ...homeSections, acceptedInsurances: next });
                        }}
                      />
                      <input
                        className="admin-input"
                        placeholder="Link (/no-fault-doctor/)"
                        value={ins.to}
                        onChange={(e) => {
                          const next = [...homeSections.acceptedInsurances];
                          next[idx] = { ...next[idx], to: e.target.value };
                          setHomeSections({ ...homeSections, acceptedInsurances: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-field admin-field--full" style={{ marginTop: 10 }}>
                <label className="admin-label">Specialty Cards (4 cards)</label>
                <div style={{ display: 'grid', gap: 12 }}>
                  {homeSections.specialties.map((sp, idx) => (
                    <div key={idx} style={{ padding: 12, border: '1px solid var(--color-border-light)', borderRadius: 10, background: '#f8fafc', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <input
                        className="admin-input"
                        placeholder="Title"
                        value={sp.title}
                        onChange={(e) => {
                          const next = [...homeSections.specialties];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setHomeSections({ ...homeSections, specialties: next });
                        }}
                      />
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input
                          className="admin-input"
                          placeholder="Image URL"
                          value={sp.image}
                          onChange={(e) => {
                            const next = [...homeSections.specialties];
                            next[idx] = { ...next[idx], image: e.target.value };
                            setHomeSections({ ...homeSections, specialties: next });
                          }}
                        />
                        <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                          <Upload size={14} />
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            hidden
                            onChange={(e) =>
                              uploadImage(e.target.files?.[0], `spec-${idx}`, (url) => {
                                const next = [...homeSections.specialties];
                                next[idx] = { ...next[idx], image: url };
                                setHomeSections((p) => ({ ...p, specialties: next }));
                              })
                            }
                          />
                        </label>
                      </div>
                      <textarea
                        rows={2}
                        className="admin-textarea"
                        style={{ gridColumn: '1 / -1' }}
                        value={sp.description}
                        onChange={(e) => {
                          const next = [...homeSections.specialties];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setHomeSections({ ...homeSections, specialties: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {isHome && homeTab === 'injuries' && (
            <>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Injuries by Body Area (6 cards)</label>
                <div style={{ display: 'grid', gap: 12 }}>
                  {homeSections.injuriesByBodyArea.map((area, idx) => (
                    <div key={idx} style={{ padding: 12, border: '1px solid var(--color-border-light)', borderRadius: 10, background: '#f8fafc', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <input
                        className="admin-input"
                        placeholder="Title"
                        value={area.title}
                        onChange={(e) => {
                          const next = [...homeSections.injuriesByBodyArea];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setHomeSections({ ...homeSections, injuriesByBodyArea: next });
                        }}
                      />
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input
                          className="admin-input"
                          placeholder="Image URL"
                          value={area.image}
                          onChange={(e) => {
                            const next = [...homeSections.injuriesByBodyArea];
                            next[idx] = { ...next[idx], image: e.target.value };
                            setHomeSections({ ...homeSections, injuriesByBodyArea: next });
                          }}
                        />
                        <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                          <Upload size={14} />
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            hidden
                            onChange={(e) =>
                              uploadImage(e.target.files?.[0], `inj-${idx}`, (url) => {
                                const next = [...homeSections.injuriesByBodyArea];
                                next[idx] = { ...next[idx], image: url };
                                setHomeSections((p) => ({ ...p, injuriesByBodyArea: next }));
                              })
                            }
                          />
                        </label>
                      </div>
                      <input
                        className="admin-input"
                        style={{ gridColumn: '1 / -1' }}
                        placeholder="Tags (comma-separated)"
                        value={(area.conditions || []).join(', ')}
                        onChange={(e) => {
                          const next = [...homeSections.injuriesByBodyArea];
                          next[idx] = {
                            ...next[idx],
                            conditions: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                          };
                          setHomeSections({ ...homeSections, injuriesByBodyArea: next });
                        }}
                      />
                      <textarea
                        rows={2}
                        className="admin-textarea"
                        style={{ gridColumn: '1 / -1' }}
                        value={area.description}
                        onChange={(e) => {
                          const next = [...homeSections.injuriesByBodyArea];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setHomeSections({ ...homeSections, injuriesByBodyArea: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-field admin-field--full" style={{ marginTop: 10 }}>
                <label className="admin-label">Why Patients Choose Us (6 cards)</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {homeSections.whyChooseUs.map((item, idx) => (
                    <div key={idx} style={{ padding: 10, border: '1px solid var(--color-border-light)', borderRadius: 8, background: '#f8fafc', display: 'grid', gap: 6 }}>
                      <input
                        className="admin-input"
                        value={item.title}
                        onChange={(e) => {
                          const next = [...homeSections.whyChooseUs];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setHomeSections({ ...homeSections, whyChooseUs: next });
                        }}
                      />
                      <textarea
                        rows={2}
                        className="admin-textarea"
                        value={item.description}
                        onChange={(e) => {
                          const next = [...homeSections.whyChooseUs];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setHomeSections({ ...homeSections, whyChooseUs: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {isHome && homeTab === 'testimonials' && (
            <>
              <div className="admin-field admin-field--full">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label className="admin-label">Patient Testimonials ({homeSections.testimonials.length})</label>
                  <button
                    type="button"
                    className="btn btn-outline-teal btn-sm"
                    onClick={() =>
                      setHomeSections({
                        ...homeSections,
                        testimonials: [
                          ...homeSections.testimonials,
                          { id: `t-${Date.now()}`, quote: '', author: '', location: '', image: '' },
                        ],
                      })
                    }
                  >
                    + Add Testimonial
                  </button>
                </div>
                <div style={{ display: 'grid', gap: 10 }}>
                  {homeSections.testimonials.map((t, idx) => (
                    <div key={t.id || idx} style={{ padding: 12, border: '1px solid var(--color-border-light)', borderRadius: 10, background: '#f8fafc', display: 'grid', gap: 8 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr auto', gap: 8, alignItems: 'center' }}>
                        <input
                          className="admin-input"
                          placeholder="Author (e.g. Maria L.)"
                          value={t.author}
                          onChange={(e) => {
                            const next = [...homeSections.testimonials];
                            next[idx] = { ...next[idx], author: e.target.value };
                            setHomeSections({ ...homeSections, testimonials: next });
                          }}
                        />
                        <input
                          className="admin-input"
                          placeholder="Location (e.g. Newark, NJ)"
                          value={t.location}
                          onChange={(e) => {
                            const next = [...homeSections.testimonials];
                            next[idx] = { ...next[idx], location: e.target.value };
                            setHomeSections({ ...homeSections, testimonials: next });
                          }}
                        />
                        <div style={{ display: 'flex', gap: 6 }}>
                          <input
                            className="admin-input"
                            placeholder="Patient Image URL (optional)"
                            value={t.image || ''}
                            onChange={(e) => {
                              const next = [...homeSections.testimonials];
                              next[idx] = { ...next[idx], image: e.target.value };
                              setHomeSections({ ...homeSections, testimonials: next });
                            }}
                          />
                          <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer', flexShrink: 0 }} title="Upload patient photo">
                            <Upload size={14} />
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              hidden
                              onChange={(e) =>
                                uploadImage(e.target.files?.[0], `test-img-${idx}`, (url) => {
                                  const next = [...homeSections.testimonials];
                                  next[idx] = { ...next[idx], image: url };
                                  setHomeSections((p) => ({ ...p, testimonials: next }));
                                })
                              }
                            />
                          </label>
                        </div>
                        <button
                          type="button"
                          className="admin-action-btn admin-action-btn--danger"
                          onClick={() =>
                            setHomeSections({
                              ...homeSections,
                              testimonials: homeSections.testimonials.filter((_, i) => i !== idx),
                            })
                          }
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        className="admin-textarea"
                        placeholder="Patient quote"
                        value={t.quote}
                        onChange={(e) => {
                          const next = [...homeSections.testimonials];
                          next[idx] = { ...next[idx], quote: e.target.value };
                          setHomeSections({ ...homeSections, testimonials: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-field admin-field--full" style={{ marginTop: 10 }}>
                <label className="admin-label">Final CTA Banner Title</label>
                <input
                  className="admin-input"
                  value={homeSections.cta.title}
                  onChange={(e) =>
                    setHomeSections({ ...homeSections, cta: { ...homeSections.cta, title: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Final CTA Banner Description</label>
                <textarea
                  rows={2}
                  className="admin-textarea"
                  value={homeSections.cta.description}
                  onChange={(e) =>
                    setHomeSections({ ...homeSections, cta: { ...homeSections.cta, description: e.target.value } })
                  }
                />
              </div>
            </>
          )}

          {selectedSlug === 'about-us' && (
            <>
              <div className="admin-field">
                <label className="admin-label">Hero Badge</label>
                <input className="admin-input" value={aboutSections.heroBadge} onChange={(e) => setAboutSections({ ...aboutSections, heroBadge: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Hero Heading</label>
                <input className="admin-input" value={aboutSections.heroTitle} onChange={(e) => setAboutSections({ ...aboutSections, heroTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Subtitle</label>
                <textarea rows={2} className="admin-textarea" value={aboutSections.heroSubtitle} onChange={(e) => setAboutSections({ ...aboutSections, heroSubtitle: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Mission Badge</label>
                <input className="admin-input" value={aboutSections.missionBadge} onChange={(e) => setAboutSections({ ...aboutSections, missionBadge: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Mission Heading</label>
                <input className="admin-input" value={aboutSections.missionHeading} onChange={(e) => setAboutSections({ ...aboutSections, missionHeading: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Mission Paragraph 1</label>
                <textarea rows={3} className="admin-textarea" value={aboutSections.missionPara1} onChange={(e) => setAboutSections({ ...aboutSections, missionPara1: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Mission Paragraph 2</label>
                <textarea rows={2} className="admin-textarea" value={aboutSections.missionPara2} onChange={(e) => setAboutSections({ ...aboutSections, missionPara2: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Mission Image</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="admin-input" value={aboutSections.missionImage} onChange={(e) => setAboutSections({ ...aboutSections, missionImage: e.target.value })} />
                  <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      hidden
                      onChange={(e) =>
                        uploadImage(e.target.files?.[0], 'about-img', (url) =>
                          setAboutSections((p) => ({ ...p, missionImage: url }))
                        )
                      }
                    />
                  </label>
                </div>
              </div>
              <div className="admin-field">
                <label className="admin-label">Rating Score &amp; Label</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="admin-input" style={{ width: 90 }} value={aboutSections.ratingScore} onChange={(e) => setAboutSections({ ...aboutSections, ratingScore: e.target.value })} />
                  <input className="admin-input" value={aboutSections.ratingLabel} onChange={(e) => setAboutSections({ ...aboutSections, ratingLabel: e.target.value })} />
                </div>
              </div>
              <div className="admin-field">
                <label className="admin-label">Teal Strip Title</label>
                <input className="admin-input" value={aboutSections.stripTitle} onChange={(e) => setAboutSections({ ...aboutSections, stripTitle: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Teal Strip Subtitle</label>
                <input className="admin-input" value={aboutSections.stripSubtitle} onChange={(e) => setAboutSections({ ...aboutSections, stripSubtitle: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Teal Strip CTA Button Label</label>
                <input className="admin-input" value={aboutSections.stripCtaLabel} onChange={(e) => setAboutSections({ ...aboutSections, stripCtaLabel: e.target.value })} />
              </div>

              <div className="admin-field admin-field--full">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label className="admin-label" style={{ marginBottom: 0 }}>Mission Pillars ({aboutSections.missionPillars?.length || 0})</label>
                  <button
                    type="button"
                    className="btn btn-outline-teal btn-sm"
                    onClick={() =>
                      setAboutSections((p) => ({
                        ...p,
                        missionPillars: [...(p.missionPillars || []), { title: '', description: '' }],
                      }))
                    }
                  >
                    + Add Pillar
                  </button>
                </div>
                <div style={{ display: 'grid', gap: 10 }}>
                  {(aboutSections.missionPillars || []).map((pillar, idx) => (
                    <div key={idx} style={{ padding: 12, border: '1px solid var(--color-border-light)', borderRadius: 10, background: '#f8fafc', display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 8, alignItems: 'center' }}>
                      <input
                        className="admin-input"
                        placeholder="Pillar Title"
                        value={pillar.title}
                        onChange={(e) => {
                          const next = [...aboutSections.missionPillars];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setAboutSections({ ...aboutSections, missionPillars: next });
                        }}
                      />
                      <input
                        className="admin-input"
                        placeholder="Pillar Description"
                        value={pillar.description}
                        onChange={(e) => {
                          const next = [...aboutSections.missionPillars];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setAboutSections({ ...aboutSections, missionPillars: next });
                        }}
                      />
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn--danger"
                        onClick={() =>
                          setAboutSections((p) => ({
                            ...p,
                            missionPillars: p.missionPillars.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-field">
                <label className="admin-label">Values Section Badge</label>
                <input className="admin-input" value={aboutSections.valuesBadge} onChange={(e) => setAboutSections({ ...aboutSections, valuesBadge: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Values Section Heading</label>
                <input className="admin-input" value={aboutSections.valuesTitle} onChange={(e) => setAboutSections({ ...aboutSections, valuesTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Values Section Subtitle</label>
                <textarea rows={2} className="admin-textarea" value={aboutSections.valuesSubtitle} onChange={(e) => setAboutSections({ ...aboutSections, valuesSubtitle: e.target.value })} />
              </div>

              <div className="admin-field admin-field--full">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label className="admin-label" style={{ marginBottom: 0 }}>What We Stand For — Value Cards ({aboutSections.values?.length || 0})</label>
                  <button
                    type="button"
                    className="btn btn-outline-teal btn-sm"
                    onClick={() =>
                      setAboutSections((p) => ({
                        ...p,
                        values: [...(p.values || []), { title: '', description: '', image: '' }],
                      }))
                    }
                  >
                    + Add Value Card
                  </button>
                </div>
                <div style={{ display: 'grid', gap: 12 }}>
                  {(aboutSections.values || []).map((val, idx) => (
                    <div key={idx} style={{ padding: 12, border: '1px solid var(--color-border-light)', borderRadius: 10, background: '#f8fafc', display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'start' }}>
                      <input
                        className="admin-input"
                        placeholder="Value Title (e.g. Compassion First)"
                        value={val.title}
                        onChange={(e) => {
                          const next = [...aboutSections.values];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setAboutSections({ ...aboutSections, values: next });
                        }}
                      />
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input
                          className="admin-input"
                          placeholder="Icon / Image URL"
                          value={val.image}
                          onChange={(e) => {
                            const next = [...aboutSections.values];
                            next[idx] = { ...next[idx], image: e.target.value };
                            setAboutSections({ ...aboutSections, values: next });
                          }}
                        />
                        <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                          <Upload size={14} />
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            hidden
                            onChange={(e) =>
                              uploadImage(e.target.files?.[0], `about-val-${idx}`, (url) => {
                                const next = [...aboutSections.values];
                                next[idx] = { ...next[idx], image: url };
                                setAboutSections((p) => ({ ...p, values: next }));
                              })
                            }
                          />
                        </label>
                      </div>
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn--danger"
                        onClick={() =>
                          setAboutSections((p) => ({
                            ...p,
                            values: p.values.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                      <textarea
                        rows={2}
                        className="admin-textarea"
                        placeholder="Value Description"
                        style={{ gridColumn: '1 / -1' }}
                        value={val.description}
                        onChange={(e) => {
                          const next = [...aboutSections.values];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setAboutSections({ ...aboutSections, values: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-field admin-field--full">
                <label className="admin-label">Accreditations Section Heading</label>
                <input className="admin-input" value={aboutSections.accreditationsTitle} onChange={(e) => setAboutSections({ ...aboutSections, accreditationsTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label className="admin-label" style={{ marginBottom: 0 }}>Accreditations &amp; Affiliations Badges ({aboutSections.accreditations?.length || 0})</label>
                  <button
                    type="button"
                    className="btn btn-outline-teal btn-sm"
                    onClick={() =>
                      setAboutSections((p) => ({
                        ...p,
                        accreditations: [...(p.accreditations || []), ''],
                      }))
                    }
                  >
                    + Add Badge
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                  {(aboutSections.accreditations || []).map((acc, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: 6 }}>
                      <input
                        className="admin-input"
                        value={acc}
                        onChange={(e) => {
                          const next = [...aboutSections.accreditations];
                          next[idx] = e.target.value;
                          setAboutSections({ ...aboutSections, accreditations: next });
                        }}
                      />
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn--danger"
                        onClick={() =>
                          setAboutSections((p) => ({
                            ...p,
                            accreditations: p.accreditations.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {selectedSlug === 'specialty' && (
            <>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Heading</label>
                <input className="admin-input" value={specSections.heroTitle} onChange={(e) => setSpecSections({ ...specSections, heroTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Subtitle</label>
                <textarea rows={2} className="admin-textarea" value={specSections.heroSubtitle} onChange={(e) => setSpecSections({ ...specSections, heroSubtitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Specialty Cards (4 cards)</label>
                <div style={{ display: 'grid', gap: 12 }}>
                  {specSections.specialties.map((sp, idx) => (
                    <div key={idx} style={{ padding: 12, border: '1px solid var(--color-border-light)', borderRadius: 10, background: '#f8fafc', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <input
                        className="admin-input"
                        value={sp.title}
                        onChange={(e) => {
                          const next = [...specSections.specialties];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setSpecSections({ ...specSections, specialties: next });
                        }}
                      />
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input
                          className="admin-input"
                          value={sp.image}
                          onChange={(e) => {
                            const next = [...specSections.specialties];
                            next[idx] = { ...next[idx], image: e.target.value };
                            setSpecSections({ ...specSections, specialties: next });
                          }}
                        />
                        <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                          <Upload size={14} />
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            hidden
                            onChange={(e) =>
                              uploadImage(e.target.files?.[0], `sp-hub-${idx}`, (url) => {
                                const next = [...specSections.specialties];
                                next[idx] = { ...next[idx], image: url };
                                setSpecSections((p) => ({ ...p, specialties: next }));
                              })
                            }
                          />
                        </label>
                      </div>
                      <textarea
                        rows={2}
                        className="admin-textarea"
                        style={{ gridColumn: '1 / -1' }}
                        value={sp.description}
                        onChange={(e) => {
                          const next = [...specSections.specialties];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setSpecSections({ ...specSections, specialties: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="admin-field">
                <label className="admin-label">Locations Section Heading</label>
                <input className="admin-input" value={specSections.locationsTitle} onChange={(e) => setSpecSections({ ...specSections, locationsTitle: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Locations Section Subtitle</label>
                <input className="admin-input" value={specSections.locationsSubtitle} onChange={(e) => setSpecSections({ ...specSections, locationsSubtitle: e.target.value })} />
              </div>
            </>
          )}

          {selectedSlug === 'contact-us' && (
            <>
              <div className="admin-field">
                <label className="admin-label">Hero Badge</label>
                <input className="admin-input" value={contactSections.heroBadge} onChange={(e) => setContactSections({ ...contactSections, heroBadge: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Hero Heading</label>
                <input className="admin-input" value={contactSections.heroTitle} onChange={(e) => setContactSections({ ...contactSections, heroTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Subtitle</label>
                <textarea rows={2} className="admin-textarea" value={contactSections.heroSubtitle} onChange={(e) => setContactSections({ ...contactSections, heroSubtitle: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Contact Info Card Title</label>
                <input className="admin-input" value={contactSections.infoTitle} onChange={(e) => setContactSections({ ...contactSections, infoTitle: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Follow Us Label</label>
                <input className="admin-input" value={contactSections.followTitle} onChange={(e) => setContactSections({ ...contactSections, followTitle: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Form Eyebrow Badge</label>
                <input className="admin-input" value={contactSections.formBadge} onChange={(e) => setContactSections({ ...contactSections, formBadge: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Form Heading</label>
                <input className="admin-input" value={contactSections.formTitle} onChange={(e) => setContactSections({ ...contactSections, formTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Form Subtitle</label>
                <input className="admin-input" value={contactSections.formSubtitle} onChange={(e) => setContactSections({ ...contactSections, formSubtitle: e.target.value })} />
              </div>
            </>
          )}

          {isSpecialtyDetail && (
            <>
              <div className="admin-field">
                <label className="admin-label">Hero Badge</label>
                <input className="admin-input" value={specDetailSections.badge} onChange={(e) => setSpecDetailSections({ ...specDetailSections, badge: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Hero Background Image</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="admin-input" value={specDetailSections.heroBgImage} onChange={(e) => setSpecDetailSections({ ...specDetailSections, heroBgImage: e.target.value })} />
                  <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      hidden
                      onChange={(e) =>
                        uploadImage(e.target.files?.[0], `sp-bg-${selectedSlug}`, (url) =>
                          setSpecDetailSections((p) => ({ ...p, heroBgImage: url }))
                        )
                      }
                    />
                  </label>
                </div>
              </div>
              <div className="admin-field">
                <label className="admin-label">Hero Title Prefix</label>
                <input className="admin-input" value={specDetailSections.heroTitlePrefix} onChange={(e) => setSpecDetailSections({ ...specDetailSections, heroTitlePrefix: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Hero Title Accent (Teal)</label>
                <input className="admin-input" value={specDetailSections.heroTitleAccent} onChange={(e) => setSpecDetailSections({ ...specDetailSections, heroTitleAccent: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Title Suffix</label>
                <input className="admin-input" value={specDetailSections.heroTitleSuffix} onChange={(e) => setSpecDetailSections({ ...specDetailSections, heroTitleSuffix: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Lead Paragraph</label>
                <textarea rows={3} className="admin-textarea" value={specDetailSections.heroLead} onChange={(e) => setSpecDetailSections({ ...specDetailSections, heroLead: e.target.value })} />
              </div>

              <div className="admin-field admin-field--full">
                <label className="admin-label">Trust Strip Items (1 per line)</label>
                <textarea
                  rows={3}
                  className="admin-textarea"
                  value={(specDetailSections.trustItems || []).join('\n')}
                  onChange={(e) =>
                    setSpecDetailSections({
                      ...specDetailSections,
                      trustItems: e.target.value.split('\n').map((l) => l.trim()).filter(Boolean),
                    })
                  }
                />
              </div>

              <div className="admin-field">
                <label className="admin-label">About Eyebrow Badge</label>
                <input className="admin-input" value={specDetailSections.aboutBadge} onChange={(e) => setSpecDetailSections({ ...specDetailSections, aboutBadge: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">About Image</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="admin-input" value={specDetailSections.aboutImage} onChange={(e) => setSpecDetailSections({ ...specDetailSections, aboutImage: e.target.value })} />
                  <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      hidden
                      onChange={(e) =>
                        uploadImage(e.target.files?.[0], `sp-about-${selectedSlug}`, (url) =>
                          setSpecDetailSections((p) => ({ ...p, aboutImage: url }))
                        )
                      }
                    />
                  </label>
                </div>
              </div>
              <div className="admin-field">
                <label className="admin-label">About Title Prefix</label>
                <input className="admin-input" value={specDetailSections.aboutTitlePrefix} onChange={(e) => setSpecDetailSections({ ...specDetailSections, aboutTitlePrefix: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">About Title Accent (Teal)</label>
                <input className="admin-input" value={specDetailSections.aboutTitleAccent} onChange={(e) => setSpecDetailSections({ ...specDetailSections, aboutTitleAccent: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">About Paragraphs (separate with blank line)</label>
                <textarea
                  rows={5}
                  className="admin-textarea"
                  value={(specDetailSections.aboutParagraphs || []).join('\n\n')}
                  onChange={(e) =>
                    setSpecDetailSections({
                      ...specDetailSections,
                      aboutParagraphs: e.target.value.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
                    })
                  }
                />
              </div>

              <div className="admin-field">
                <label className="admin-label">Conditions Heading Prefix</label>
                <input className="admin-input" value={specDetailSections.conditionsTitlePrefix} onChange={(e) => setSpecDetailSections({ ...specDetailSections, conditionsTitlePrefix: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Conditions Heading Accent</label>
                <input className="admin-input" value={specDetailSections.conditionsTitleAccent} onChange={(e) => setSpecDetailSections({ ...specDetailSections, conditionsTitleAccent: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label className="admin-label" style={{ marginBottom: 0 }}>Conditions We Treat ({specDetailSections.conditions?.length || 0})</label>
                  <button
                    type="button"
                    className="btn btn-outline-teal btn-sm"
                    onClick={() =>
                      setSpecDetailSections((p) => ({
                        ...p,
                        conditions: [...(p.conditions || []), { title: '', description: '' }],
                      }))
                    }
                  >
                    + Add Condition
                  </button>
                </div>
                <div style={{ display: 'grid', gap: 10 }}>
                  {(specDetailSections.conditions || []).map((c, idx) => (
                    <div key={idx} style={{ padding: 12, border: '1px solid var(--color-border-light)', borderRadius: 10, background: '#f8fafc', display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 8, alignItems: 'center' }}>
                      <input
                        className="admin-input"
                        placeholder="Condition Title"
                        value={c.title}
                        onChange={(e) => {
                          const next = [...specDetailSections.conditions];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setSpecDetailSections({ ...specDetailSections, conditions: next });
                        }}
                      />
                      <input
                        className="admin-input"
                        placeholder="Condition Description"
                        value={c.description}
                        onChange={(e) => {
                          const next = [...specDetailSections.conditions];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setSpecDetailSections({ ...specDetailSections, conditions: next });
                        }}
                      />
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn--danger"
                        onClick={() =>
                          setSpecDetailSections((p) => ({
                            ...p,
                            conditions: p.conditions.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-field">
                <label className="admin-label">Steps Heading Prefix</label>
                <input className="admin-input" value={specDetailSections.stepsTitlePrefix} onChange={(e) => setSpecDetailSections({ ...specDetailSections, stepsTitlePrefix: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Steps Heading Accent</label>
                <input className="admin-input" value={specDetailSections.stepsTitleAccent} onChange={(e) => setSpecDetailSections({ ...specDetailSections, stepsTitleAccent: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label className="admin-label" style={{ marginBottom: 0 }}>How It Works Steps ({specDetailSections.steps?.length || 0})</label>
                  <button
                    type="button"
                    className="btn btn-outline-teal btn-sm"
                    onClick={() =>
                      setSpecDetailSections((p) => ({
                        ...p,
                        steps: [...(p.steps || []), { title: '', description: '' }],
                      }))
                    }
                  >
                    + Add Step
                  </button>
                </div>
                <div style={{ display: 'grid', gap: 10 }}>
                  {(specDetailSections.steps || []).map((st, idx) => (
                    <div key={idx} style={{ padding: 12, border: '1px solid var(--color-border-light)', borderRadius: 10, background: '#f8fafc', display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 8, alignItems: 'center' }}>
                      <input
                        className="admin-input"
                        placeholder="Step Title"
                        value={st.title}
                        onChange={(e) => {
                          const next = [...specDetailSections.steps];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setSpecDetailSections({ ...specDetailSections, steps: next });
                        }}
                      />
                      <input
                        className="admin-input"
                        placeholder="Step Description"
                        value={st.description}
                        onChange={(e) => {
                          const next = [...specDetailSections.steps];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setSpecDetailSections({ ...specDetailSections, steps: next });
                        }}
                      />
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn--danger"
                        onClick={() =>
                          setSpecDetailSections((p) => ({
                            ...p,
                            steps: p.steps.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-field admin-field--full">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label className="admin-label" style={{ marginBottom: 0 }}>Stats Band ({specDetailSections.stats?.length || 0})</label>
                  <button
                    type="button"
                    className="btn btn-outline-teal btn-sm"
                    onClick={() =>
                      setSpecDetailSections((p) => ({
                        ...p,
                        stats: [...(p.stats || []), { value: '', label: '' }],
                      }))
                    }
                  >
                    + Add Stat
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                  {(specDetailSections.stats || []).map((st, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: 6 }}>
                      <input
                        className="admin-input"
                        style={{ width: 95 }}
                        placeholder="Value"
                        value={st.value}
                        onChange={(e) => {
                          const next = [...specDetailSections.stats];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setSpecDetailSections({ ...specDetailSections, stats: next });
                        }}
                      />
                      <input
                        className="admin-input"
                        placeholder="Label"
                        value={st.label}
                        onChange={(e) => {
                          const next = [...specDetailSections.stats];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setSpecDetailSections({ ...specDetailSections, stats: next });
                        }}
                      />
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn--danger"
                        onClick={() =>
                          setSpecDetailSections((p) => ({
                            ...p,
                            stats: p.stats.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {selectedSlug === 'providers' && (
            <>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Heading</label>
                <input className="admin-input" value={providersSections.heroTitle} onChange={(e) => setProvidersSections({ ...providersSections, heroTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Subtitle</label>
                <textarea rows={2} className="admin-textarea" value={providersSections.heroSubtitle} onChange={(e) => setProvidersSections({ ...providersSections, heroSubtitle: e.target.value })} />
              </div>
            </>
          )}

          {selectedSlug === 'locations' && (
            <>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Heading</label>
                <input className="admin-input" value={locationsHubSections.heroTitle} onChange={(e) => setLocationsHubSections({ ...locationsHubSections, heroTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Subtitle</label>
                <textarea rows={2} className="admin-textarea" value={locationsHubSections.heroSubtitle} onChange={(e) => setLocationsHubSections({ ...locationsHubSections, heroSubtitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Locations Grid Heading</label>
                <input className="admin-input" value={locationsHubSections.gridTitle} onChange={(e) => setLocationsHubSections({ ...locationsHubSections, gridTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Locations Grid Subtitle</label>
                <textarea rows={2} className="admin-textarea" value={locationsHubSections.gridSubtitle} onChange={(e) => setLocationsHubSections({ ...locationsHubSections, gridSubtitle: e.target.value })} />
              </div>
            </>
          )}

          {selectedSlug === 'blogs' && (
            <>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Heading</label>
                <input className="admin-input" value={blogsSections.heroTitle} onChange={(e) => setBlogsSections({ ...blogsSections, heroTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Subtitle</label>
                <textarea rows={2} className="admin-textarea" value={blogsSections.heroSubtitle} onChange={(e) => setBlogsSections({ ...blogsSections, heroSubtitle: e.target.value })} />
              </div>
            </>
          )}

          {selectedSlug === 'request-an-appointment' && (
            <>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Heading</label>
                <input className="admin-input" value={appointmentSections.heroTitle} onChange={(e) => setAppointmentSections({ ...appointmentSections, heroTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Hero Subtitle</label>
                <textarea rows={2} className="admin-textarea" value={appointmentSections.heroSubtitle} onChange={(e) => setAppointmentSections({ ...appointmentSections, heroSubtitle: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Form Heading</label>
                <input className="admin-input" value={appointmentSections.formTitle} onChange={(e) => setAppointmentSections({ ...appointmentSections, formTitle: e.target.value })} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Form Subtitle</label>
                <input className="admin-input" value={appointmentSections.formSubtitle} onChange={(e) => setAppointmentSections({ ...appointmentSections, formSubtitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">What Happens Next Heading</label>
                <input className="admin-input" value={appointmentSections.nextStepsTitle} onChange={(e) => setAppointmentSections({ ...appointmentSections, nextStepsTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Next Steps Items</label>
                <div style={{ display: 'grid', gap: 8 }}>
                  {(appointmentSections.nextSteps || []).map((st, idx) => (
                    <input
                      key={idx}
                      className="admin-input"
                      value={st}
                      onChange={(e) => {
                        const next = [...appointmentSections.nextSteps];
                        next[idx] = e.target.value;
                        setAppointmentSections({ ...appointmentSections, nextSteps: next });
                      }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {selectedSlug === 'thank-you' && (
            <>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Heading</label>
                <input className="admin-input" value={thankYouSections.heroTitle} onChange={(e) => setThankYouSections({ ...thankYouSections, heroTitle: e.target.value })} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Message Subtitle</label>
                <textarea rows={2} className="admin-textarea" value={thankYouSections.heroSubtitle} onChange={(e) => setThankYouSections({ ...thankYouSections, heroSubtitle: e.target.value })} />
              </div>
            </>
          )}
            </>
          )}

          {activeTab === 'seo' && (
            <>
              <div className="admin-field admin-field--full" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong style={{ fontSize: 15 }}>{currentMeta.title} — Google SEO &amp; Meta</strong>
                  <p style={{ fontSize: 12.5, color: 'var(--color-text-muted)', margin: 0 }}>
                    Customize title tag, meta description, canonical URL, keywords, and Open Graph image.
                  </p>
                </div>
                <button type="button" className="btn btn-outline-teal btn-sm" onClick={generateSchema}>
                  <Code2 size={15} />
                  <span>Auto-Generate SEO &amp; Schema</span>
                </button>
              </div>
              <div className="admin-field">
                <label className="admin-label">Page Title</label>
                <input className="admin-input" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="admin-field">
                <label className="admin-label">SEO Title</label>
                <input className="admin-input" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Canonical URL (optional override)</label>
                <input className="admin-input" placeholder="e.g. https://instantinjurydoctors.com/about-us/" value={seoCanonical} onChange={(e) => setSeoCanonical(e.target.value)} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Meta Keywords (comma-separated)</label>
                <input className="admin-input" placeholder="injury doctor, pain management, nyc" value={seoKeywords} onChange={(e) => setSeoKeywords(e.target.value)} />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">SEO Meta Description</label>
                <textarea rows={2} className="admin-textarea" value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} />
              </div>
              <div className="admin-field">
                <label className="admin-label">OG Image URL</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="admin-input" value={seoOgImage} onChange={(e) => setSeoOgImage(e.target.value)} />
                  <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      hidden
                      onChange={(e) => uploadImage(e.target.files?.[0], 'seo-og', setSeoOgImage)}
                    />
                  </label>
                </div>
              </div>
              <div className="admin-field" style={{ justifyContent: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 }}>
                  <input type="checkbox" checked={seoNoIndex} onChange={(e) => setSeoNoIndex(e.target.checked)} />
                  <span>Exclude from Search Engines (noindex)</span>
                </label>
              </div>
            </>
          )}

          {activeTab === 'faqs' && (
            <div className="admin-field admin-field--full" style={{ gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ fontSize: 15.5 }}>{currentMeta.title} FAQs ({pageFaqs.length})</strong>
                  <p style={{ fontSize: 12.5, color: 'var(--color-text-muted)', margin: 0 }}>
                    Add or edit questions that appear in the interactive accordion and Google FAQPage rich snippets.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setPageFaqs((prev) => [...prev, { q: '', a: '' }])}
                >
                  <Plus size={15} />
                  <span>Add FAQ Item</span>
                </button>
              </div>

              {pageFaqs.length === 0 ? (
                <div style={{ padding: 28, textAlign: 'center', border: '1.5px dashed var(--color-border)', borderRadius: 12, color: 'var(--color-text-muted)', fontSize: 13.5 }}>
                  No FAQs added for this page yet. Click <strong>Add FAQ Item</strong> to add one.
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 14 }}>
                  {pageFaqs.map((faq, idx) => (
                    <div key={idx} className="cms-faq-card">
                      <div className="cms-faq-card__head">
                        <span className="cms-faq-badge">FAQ #{idx + 1}</span>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn--danger"
                          style={{ width: 'auto', padding: '4px 10px', gap: 5, fontSize: 12.5 }}
                          onClick={() => setPageFaqs((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          <Trash2 size={14} />
                          <span>Remove</span>
                        </button>
                      </div>

                      <div className="admin-field">
                        <label className="admin-label">Question (Q)</label>
                        <input
                          className="admin-input"
                          placeholder="Enter FAQ question..."
                          value={faq.q}
                          onChange={(e) => {
                            const next = [...pageFaqs];
                            next[idx] = { ...next[idx], q: e.target.value };
                            setPageFaqs(next);
                          }}
                        />
                      </div>

                      <div className="admin-field">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <label className="admin-label" style={{ marginBottom: 0 }}>
                            Answer (A){' '}
                            <span style={{ fontWeight: 400, color: 'var(--color-text-muted)' }}>
                              (Supports clickable HTML internal links)
                            </span>
                          </label>
                          <button
                            type="button"
                            className="btn btn-outline-teal btn-sm"
                            style={{ padding: '4px 10px', fontSize: 12 }}
                            onClick={() => setLinkPickerIdx(linkPickerIdx === idx ? null : idx)}
                          >
                            <Link2 size={13} />
                            <span>+ Insert Internal Link</span>
                          </button>
                        </div>

                        {linkPickerIdx === idx && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: 8, background: '#f8fafc', border: '1px solid var(--color-border-light)', borderRadius: 8 }}>
                            {INTERNAL_LINK_OPTIONS.map((opt) => (
                              <button
                                key={opt.url}
                                type="button"
                                className="btn btn-outline-teal btn-sm"
                                style={{ padding: '3px 9px', fontSize: 11.5 }}
                                onClick={() => {
                                  const anchorText = opt.label.split(' (')[0];
                                  const htmlLink = `<a href="${opt.url}">${anchorText}</a>`;
                                  const next = [...pageFaqs];
                                  next[idx] = {
                                    ...next[idx],
                                    a: next[idx].a ? `${next[idx].a} ${htmlLink}` : htmlLink,
                                  };
                                  setPageFaqs(next);
                                  setLinkPickerIdx(null);
                                }}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        )}

                        <textarea
                          rows={3}
                          className="admin-textarea"
                          placeholder="Enter FAQ answer..."
                          value={faq.a}
                          onChange={(e) => {
                            const next = [...pageFaqs];
                            next[idx] = { ...next[idx], a: e.target.value };
                            setPageFaqs(next);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'schema' && (
            <div className="admin-field admin-field--full" style={{ gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ fontSize: 15.5 }}>Google Schema (JSON-LD)</strong>
                  <p style={{ fontSize: 12.5, color: 'var(--color-text-muted)', margin: 0 }}>
                    Structured data automatically adapts to page type and includes FAQPage rich snippets when FAQs exist.
                  </p>
                </div>
                <button type="button" className="btn btn-outline-teal btn-sm" onClick={generateSchema}>
                  <Code2 size={15} />
                  <span>Auto-Generate SEO &amp; Schema</span>
                </button>
              </div>
              <textarea
                rows={12}
                className="admin-textarea"
                style={{ fontFamily: 'monospace', fontSize: 13, minHeight: 260, resize: 'vertical' }}
                value={schemaJson}
                onChange={(e) => setSchemaJson(e.target.value)}
              />
            </div>
          )}

          <div className="admin-field admin-field--full" style={{ alignItems: 'flex-end', marginTop: 8 }}>
            <button type="submit" className="btn btn-primary btn-sm">
              <Save size={16} />
              <span>Save All Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
