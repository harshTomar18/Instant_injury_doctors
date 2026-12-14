import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Award,
  CalendarCheck,
  Clock,
  Globe,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import SEO from '../components/SEO';
import AppointmentForm from '../components/AppointmentForm';
import SpecialtyCard from '../components/SpecialtyCard';
import ProviderCarousel from '../components/ProviderCarousel';
import CTABanner from '../components/CTABanner';
import {
  ACCEPTED_INSURANCES,
  HERO_STATS,
  INJURIES_BY_BODY_AREA,
  TESTIMONIALS,
  WHY_CHOOSE_US,
} from '../data/homepage';
import { SPECIALTIES } from '../data/specialties';
import { PROVIDERS } from '../data/providers';
import { SITE_CONFIG } from '../data/navigation';
import { useBookingModal } from '../context/bookingModalHook';
import { publicApi } from '../services/publicApi';

const DIFF_ICONS = {
  'same-day': Clock,
  'workers-no-fault': ShieldCheck,
  'board-certified': Award,
  locations: MapPin,
  multilingual: Globe,
  coordinated: Users,
};

export default function HomePage() {
  const { openBookingModal } = useBookingModal();
  const [featuredProviders, setFeaturedProviders] = useState(() => PROVIDERS.slice(0, 12));
  const [pageData, setPageData] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      publicApi.getProviders({ featured: 'true', limit: 12 }),
      publicApi.getPageContent('home'),
    ]).then(([provRes, pageRes]) => {
      if (!active) return;
      if (provRes.status === 'fulfilled' && Array.isArray(provRes.value?.data) && provRes.value.data.length > 0) {
        setFeaturedProviders(provRes.value.data);
      }
      if (pageRes.status === 'fulfilled' && pageRes.value) {
        setPageData(pageRes.value);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const sec = pageData?.sections || {};
  const hero = sec.hero || {
    badge: 'NY · NJ | Same Day Appointments',
    headlineWhite: 'Injured in an',
    headlineTeal: 'Accident?',
    headlineLine2White: 'Get Expert Care',
    headlineLine2Teal: 'Today',
    lead: 'Get seen by board certified specialists with same day appointments across 30+ locations. Whether you need a Car Accident Doctor, an Auto Injury Specialist, or care for a workplace injury, our team helps you get the right treatment while we handle the insurance paperwork and billing.',
    ctaLabel: 'Book Appointment',
    bgImage: '/assets/hero/ljablcjsfd-ca.webp',
  };
  const heroStats = sec.heroStats?.length ? sec.heroStats : HERO_STATS;
  const acceptedInsurances = sec.acceptedInsurances?.length ? sec.acceptedInsurances : ACCEPTED_INSURANCES;
  const specialties = sec.specialties?.length ? sec.specialties : SPECIALTIES;
  const injuries = sec.injuriesByBodyArea?.length ? sec.injuriesByBodyArea : INJURIES_BY_BODY_AREA;
  const whyChooseUs = sec.whyChooseUs?.length ? sec.whyChooseUs : WHY_CHOOSE_US;
  const testimonials = sec.testimonials?.length ? sec.testimonials : TESTIMONIALS;
  const cta = sec.cta || {};

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'MedicalOrganization',
    name: SITE_CONFIG.brandName,
    url: SITE_CONFIG.domain,
    telephone: SITE_CONFIG.phoneDisplay,
    areaServed: ['New York', 'New Jersey', 'Connecticut'],
  };

  return (
    <>
      <SEO
        title={pageData?.seo?.title || 'Instant Injury Doctors | Find Best Injury Doctors'}
        description={
          pageData?.seo?.description ||
          "Get seen by board-certified injury specialists with same-day appointments across 30+ locations in NY, NJ, and CT. Workers' Compensation and No-Fault accepted."
        }
        keywords={pageData?.seo?.keywords || ''}
        canonical={pageData?.seo?.canonical || ''}
        noIndex={Boolean(pageData?.seo?.noIndex)}
        image={pageData?.seo?.ogImage || undefined}
        path="/"
        schema={schema}
        schemaJson={pageData?.seo?.schemaJson || ''}
      />

      {/* 1. Hero + Care Finder Form */}
      <section
        className="hero"
        style={
          hero.bgImage
            ? {
                backgroundImage: `linear-gradient(90deg, rgba(10, 26, 48, 0.88) 0%, rgba(10, 26, 48, 0.72) 52%, rgba(10, 26, 48, 0.55) 100%), url('${hero.bgImage}')`,
              }
            : undefined
        }
      >
        <div className="container hero__grid">
          <div>
            <span className="eyebrow eyebrow--dark">{hero.badge}</span>
            <h1>
              {hero.headlineWhite} <span className="text-teal">{hero.headlineTeal}</span>
              <br />
              {hero.headlineLine2White}{' '}
              <span className="text-teal">{hero.headlineLine2Teal}</span>
            </h1>
            <p className="hero__lead">{hero.lead}</p>
            <div className="hero__ctas">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                style={{ borderRadius: 'var(--radius-pill)' }}
                onClick={() => openBookingModal()}
              >
                <CalendarCheck size={18} />
                <span>{hero.ctaLabel || 'Book Appointment'}</span>
              </button>
            </div>

            <div className="hero__stats">
              {heroStats.map((stat) => (
                <div key={stat.label}>
                  <div className="stat-item__value">{stat.value}</div>
                  <div className="stat-item__label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <AppointmentForm title="Find Care Near You" variant="hero" />
          </div>
        </div>
      </section>

      {/* 2. Accepted Insurances & Case Types */}
      <section className="insurance-bar">
        <div className="container insurance-bar__inner">
          <div>
            <strong style={{ color: 'var(--color-navy-900)', fontSize: 16 }}>
              Accepted Insurances &amp; Case Types
            </strong>
            <div style={{ fontSize: 13.5, color: 'var(--color-text-muted)' }}>
              No out-of-pocket surprises for covered auto &amp; workplace injuries
            </div>
          </div>
          <div className="insurance-pills">
            {acceptedInsurances.map((ins) => (
              <Link key={ins.title} to={ins.to} className="insurance-pill">
                <ShieldCheck size={17} />
                <span>{ins.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Specialized Network for Injury */}
      <section className="section section--light">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Specialized Network for Injury</span>
            <h2>Expert Care in Every Specialty</h2>
            <p>
              You should not have to guess which specialist you need after an accident. Our
              coordinated network brings the right care together in one place.
            </p>
          </div>
          <div className="grid-4">
            {specialties.map((spec) => (
              <SpecialtyCard key={spec.id || spec.title} specialty={spec} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Injuries by Body Area */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Find Providers for Different Types of Injuries</h2>
            <p>
              Accidents can affect any part of your body. Our specialists treat common injuries
              after car accidents, workplace injuries, and slips and falls.
            </p>
          </div>
          <div className="grid-3">
            {injuries.map((area) => (
              <article key={area.id || area.title} className="card injury-card">
                <img
                  src={area.image}
                  alt={area.title}
                  className="injury-card__img"
                  loading="lazy"
                />
                <h3>{area.title}</h3>
                <p style={{ fontSize: 14.5 }}>{area.description}</p>
                <div className="injury-tags">
                  {(area.conditions || []).map((c) => (
                    <span key={c} className="injury-tag">
                      {c}
                    </span>
                  ))}
                </div>
                <div className="injury-card__footer" style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => openBookingModal()}
                  >
                    <CalendarCheck size={16} />
                    <span>Book Appointment</span>
                  </button>
                  <a
                    href={SITE_CONFIG.phoneHref}
                    className="btn btn-outline-teal btn-sm notranslate"
                    style={{ padding: '0 12px', flexShrink: 0 }}
                    aria-label={`Call ${SITE_CONFIG.phoneDisplay}`}
                    title={`Call ${SITE_CONFIG.phoneDisplay}`}
                  >
                    <Phone size={16} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Patients Choose Us */}
      <section className="section section--light">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Why Patients Choose Us</span>
            <h2>The Instant Injury Doctor Difference</h2>
            <p>After an accident, you should not have to figure out your care and insurance alone.</p>
          </div>
          <div className="grid-3">
            {whyChooseUs.map((item) => {
              const Icon = DIFF_ICONS[item.id] || Activity;
              return (
                <div key={item.id || item.title} className="card diff-card">
                  <div className="diff-card__icon">
                    <Icon size={22} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 18, marginBottom: 6 }}>{item.title}</h3>
                    <p style={{ fontSize: 14.5, marginBottom: 0 }}>{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Featured Providers */}
      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 24,
              flexWrap: 'wrap',
              marginBottom: 36,
            }}
          >
            <div style={{ maxWidth: 700 }}>
              <span className="eyebrow">Accident &amp; Injury Specialists Network</span>
              <h2 style={{ marginBottom: 10 }}>Meet The Specialists Who Treat Your Injury</h2>
              <p style={{ marginBottom: 0 }}>
                Board-certified specialists committed to helping accident and injury patients
                recover. From pain management and orthopedics to physical therapy and chiropractic
                care, your treatment is coordinated through a single trusted network.
              </p>
            </div>
            <Link to="/providers/" className="btn btn-outline-teal" style={{ flexShrink: 0 }}>
              <span>View All {PROVIDERS.length} Providers</span>
              <ArrowRight size={17} />
            </Link>
          </div>
          <ProviderCarousel providers={featuredProviders} />
        </div>
      </section>

      {/* 7. Patient Testimonials */}
      <section className="section section--light">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Patient Testimonials</span>
            <h2>Trusted by Injured Patients Across NY, NJ &amp; CT</h2>
          </div>
          <div className="grid-3">
            {testimonials.map((t) => {
              const initials = String(t.author || 'P')
                .split(/\s+/)
                .map((w) => w[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();
              return (
                <article key={t.id || t.author} className="card testimonial-card">
                  <div>
                    <div className="testimonial-card__top">
                      <div className="provider-card__stars">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={16} fill="currentColor" />
                        ))}
                      </div>
                      <span className="testimonial-card__quote-mark" aria-hidden="true">
                        &rdquo;
                      </span>
                    </div>
                    <p className="testimonial-card__quote">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <div className="testimonial-card__footer">
                    {t.image ? (
                      <img
                        src={t.image}
                        alt={t.author}
                        className="testimonial-card__avatar"
                        loading="lazy"
                      />
                    ) : (
                      <div className="testimonial-card__avatar" aria-hidden="true">
                        {initials}
                      </div>
                    )}
                    <div>
                      <div className="testimonial-card__author">{t.author}</div>
                      <div className="testimonial-card__loc">{t.location}</div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Final Appointment CTA */}
      <CTABanner title={cta.title} description={cta.description} />
    </>
  );
}
