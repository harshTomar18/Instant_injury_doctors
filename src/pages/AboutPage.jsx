import { useEffect, useState } from 'react';
import { Award, CalendarCheck, ClipboardCheck, ShieldCheck, Star } from 'lucide-react';
import SEO from '../components/SEO';
import Breadcrumbs from '../components/Breadcrumbs';
import CTABanner from '../components/CTABanner';
import PageFAQs from '../components/PageFAQs';
import { useBookingModal } from '../context/bookingModalHook';
import { publicApi } from '../services/publicApi';

const MISSION_PILLARS = [
  {
    icon: CalendarCheck,
    title: 'Same-Day Appointments',
    description: 'Injury victims get priority — seen when you need it most.',
  },
  {
    icon: Award,
    title: 'Board-Certified Specialists',
    description: 'Every provider is credentialed and dedicated to injury recovery.',
  },
  {
    icon: ClipboardCheck,
    title: 'We Handle the Paperwork',
    description: "Workers' Comp and No-Fault billing managed by our expert team.",
  },
];

const VALUES = [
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
];

const ACCREDITATIONS = [
  'NYS Dept. of Health Certified',
  'ABPM Board Certified',
  "Workers' Comp Board Authorized",
  'No-Fault Insurance Approved',
  'Medicare & Medicaid Provider',
  'HIPAA Compliant',
];

export default function AboutPage() {
  const { openBookingModal } = useBookingModal();
  const [pageData, setPageData] = useState(null);

  useEffect(() => {
    let active = true;
    publicApi
      .getPageContent('about-us')
      .then((d) => {
        if (active && d) setPageData(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const s = pageData?.sections || {};
  const missionPillars = s.missionPillars?.length ? s.missionPillars : MISSION_PILLARS;
  const valuesList = s.values?.length ? s.values : VALUES;
  const accreditationsList = s.accreditations?.length ? s.accreditations : ACCREDITATIONS;
  return (
    <>
      <SEO
        title={pageData?.seo?.title || 'About Us - Instant Injury Doctor'}
        description={
          pageData?.seo?.description ||
          "Since 2009, we've built a trusted network of specialists dedicated to helping injury victims recover faster — with compassion, expertise, and zero red tape."
        }
        keywords={pageData?.seo?.keywords || ''}
        canonical={pageData?.seo?.canonical || ''}
        noIndex={Boolean(pageData?.seo?.noIndex)}
        schemaJson={pageData?.seo?.schemaJson || ''}
        path="/about-us/"
        image={pageData?.seo?.ogImage || s.missionImage || '/assets/about/We-Exist-to-Get-You-Back-on-Your-Feet.png'}
      />

      {/* 1. Hero */}
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: 'About Us' }]} />
          <span className="eyebrow eyebrow--dark">{s.heroBadge || 'Know More'}</span>
          <h1>{s.heroTitle || 'About Us'}</h1>
          <p>
            {s.heroSubtitle ||
              "Since 2009, we've built a trusted network of specialists dedicated to helping injury victims recover faster — with compassion, expertise, and zero red tape."}
          </p>
        </div>
      </section>

      {/* 2. Our Mission */}
      <section className="section">
        <div className="container">
          <div className="mission-grid">
            <div>
              <span className="eyebrow">{s.missionBadge || 'Our Mission'}</span>
              <h2 style={{ fontSize: 'clamp(28px, 3.4vw, 38px)', marginBottom: 18 }}>
                {s.missionHeading || 'We Exist to Get You Back on Your Feet'}
              </h2>
              <p style={{ fontSize: 16 }}>
                {s.missionPara1 ||
                  "Instant Injury Doctor was founded to eliminate barriers injury victims face when seeking specialist care — same-day access, Workers' Comp and No-Fault expertise, board-certified specialists across 30+ locations."}
              </p>
              <p style={{ fontSize: 16, marginBottom: 0 }}>
                {s.missionPara2 ||
                  "We believe that excellent injury care should be immediate, compassionate, and stress-free. You've already been through enough."}
              </p>
            </div>

            <div className="mission-media">
              <img
                src={s.missionImage || '/assets/about/We-Exist-to-Get-You-Back-on-Your-Feet.png'}
                alt="Physical therapist assisting an injured patient walking on parallel bars"
                className="mission-media__img"
              />
              <div className="mission-rating-badge">
                <div className="mission-rating-badge__score">
                  <span>{s.ratingScore || '4.9'}</span>
                  <Star size={22} fill="currentColor" />
                </div>
                <div className="mission-rating-badge__label">{s.ratingLabel || 'Average Rating'}</div>
              </div>
            </div>
          </div>

          <div className="mission-pillars">
            {missionPillars.map((pillar, idx) => {
              const Icon = MISSION_PILLARS[idx % MISSION_PILLARS.length]?.icon || CalendarCheck;
              return (
                <div key={pillar.title || idx} className="mission-pillar">
                  <div className="mission-pillar__icon">
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 16, marginBottom: 4 }}>{pillar.title}</h3>
                    <p style={{ fontSize: 13.5, marginBottom: 0 }}>{pillar.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Teal Strip CTA */}
      <section className="teal-strip">
        <div className="container teal-strip__inner">
          <div>
            <h2>{s.stripTitle || 'Ready to Experience the Difference?'}</h2>
            <p>{s.stripSubtitle || 'Same-day appointments. No out-of-pocket cost for most cases.'}</p>
          </div>
          <button
            type="button"
            className="btn btn-lg"
            style={{ background: '#ffffff', color: 'var(--color-navy-900)' }}
            onClick={() => openBookingModal()}
          >
            <CalendarCheck size={18} />
            <span>{s.stripCtaLabel || 'Book Appointment'}</span>
          </button>
        </div>
      </section>

      {/* 4. Our Values */}
      <section className="section section--light">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">{s.valuesBadge || 'Our Values'}</span>
            <h2>{s.valuesTitle || 'What We Stand For'}</h2>
            <p>
              {s.valuesSubtitle ||
                'Comprehensive injury treatment from board-certified specialists with decades of combined experience.'}
            </p>
          </div>

          <div className="grid-3">
            {valuesList.map((val, idx) => (
              <article key={val.title || idx} className="card value-card">
                <img
                  src={val.image || VALUES[idx % VALUES.length]?.image}
                  alt={val.title}
                  className="value-card__img"
                  loading="lazy"
                />
                <h3>{val.title}</h3>
                <p>{val.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Accreditations & Affiliations */}
      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: 28 }}>
            <h2>{s.accreditationsTitle || 'Accreditations & Affiliations'}</h2>
          </div>
          <div className="accreditations-grid">
            {accreditationsList.map((acc, idx) => (
              <span key={`${acc}-${idx}`} className="accreditation-pill">
                <ShieldCheck size={17} className="text-teal" />
                <span>{acc}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <PageFAQs faqs={s.faqs} />

      <CTABanner />
    </>
  );
}
