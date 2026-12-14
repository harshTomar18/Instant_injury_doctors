import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, CheckCircle2, Minus, Phone, Plus, ShieldCheck } from 'lucide-react';
import AppointmentForm from './AppointmentForm';
import ConditionSvgIcon from './ConditionSvgIcon';
import CTABanner from './CTABanner';
import SEO from './SEO';
import { SITE_CONFIG } from '../data/navigation';
import { useBookingModal } from '../context/bookingModalHook';
import { useSite } from '../context/siteHook';
import { sanitizeHtml } from '../utils/sanitize';

export default function DetailPageView({
  seo,
  hero,
  trustItems = [],
  about,
  conditions,
  steps,
  stats = [],
  faqs = [],
  related,
  formTitle = 'Find Care Near You',
}) {
  const [openFaq, setOpenFaq] = useState(0);
  const { openBookingModal } = useBookingModal();
  const { settings } = useSite();
  const phoneDisplay = settings?.phoneDisplay || SITE_CONFIG.phoneDisplay;
  const phoneHref = settings?.phoneHref || `tel:${phoneDisplay}`;

  const validTrust = trustItems.length
    ? trustItems
    : [
        'Same-Day Appointments',
        'Board-Certified Specialists',
        "Workers' Comp & No-Fault",
        '30+ Tri-State Locations',
      ];

  const validStats = stats.length
    ? stats
    : [
        { value: '30+', label: 'Locations' },
        { value: '98%', label: 'Satisfaction Rate' },
        { value: '15+', label: 'Years Experience' },
        { value: 'Same-Day', label: 'Appointments' },
      ];

  const validConditions = conditions?.items || [];
  const validSteps = steps?.items || [];
  const validFaqs = faqs.filter((f) => f?.q && f?.a);
  const relatedItems = related?.items || [];

  return (
    <>
      <SEO {...seo} />

      {/* 1. Hero + Find Care Near You */}
      <section
        className="hero"
        style={{
          backgroundImage: `linear-gradient(95deg, rgba(6, 21, 41, 0.92) 0%, rgba(10, 31, 60, 0.78) 55%, rgba(0, 110, 102, 0.56) 100%), url('${hero.bgImage || '/assets/hero/ljablcjsfd-ca.webp'}')`,
        }}
      >
        <div className="container hero__grid">
          <div>
            {hero.badge && <span className="eyebrow eyebrow--dark">{hero.badge}</span>}
            <h1>
              {hero.titlePrefix}{' '}
              {hero.titleAccent && <span className="text-teal">{hero.titleAccent}</span>}{' '}
              {hero.titleSuffix || ''}
            </h1>
            {hero.lead && <p className="hero__lead">{hero.lead}</p>}

            <div className="hero__ctas" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                style={{ borderRadius: 'var(--radius-pill)' }}
                onClick={() => openBookingModal()}
              >
                <CalendarCheck size={18} />
                <span>Book Appointment</span>
              </button>
              <a
                href={phoneHref}
                className="btn btn-outline-white btn-lg notranslate"
                style={{ borderRadius: 'var(--radius-pill)' }}
              >
                <Phone size={17} />
                <span>Call {phoneDisplay}</span>
              </a>
              {validConditions.length > 0 && (
                <a
                  href="#detail-conditions"
                  className="btn btn-outline-white btn-lg"
                  style={{ borderRadius: 'var(--radius-pill)' }}
                >
                  <span>{hero.secondaryCtaLabel || 'View Conditions'}</span>
                  <ArrowRight size={17} />
                </a>
              )}
            </div>
          </div>

          <div>
            <AppointmentForm title={formTitle} variant="hero" />
          </div>
        </div>
      </section>

      {/* 2. 4-Item Trust Strip */}
      <section className="trust-strip">
        <div className="container trust-strip__grid">
          {validTrust.slice(0, 4).map((item) => (
            <div key={item} className="trust-strip__item">
              <span className="trust-strip__icon">
                <ShieldCheck size={16} />
              </span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. About / Overview Split with Framed Media */}
      <section className="section">
        <div className="container spec-about-grid">
          <div className="spec-about-copy">
            <span className="eyebrow">{about.badge || 'Overview'}</span>
            <h2 style={{ fontSize: 'clamp(26px, 3.1vw, 36px)', marginBottom: 18 }}>
              {about.titlePrefix}{' '}
              {about.titleAccent && <span className="text-teal">{about.titleAccent}</span>}
            </h2>

            <div className="prose">
              {about.html ? (
                <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(about.html) }} />
              ) : (
                (about.paragraphs || []).map((para, i) => (
                  <p key={i} style={{ fontSize: 15.5, lineHeight: 1.7 }}>
                    {para}
                  </p>
                ))
              )}
            </div>

            <div className="spec-about-highlights">
              <div className="spec-about-highlight">
                <CheckCircle2 size={16} className="text-teal" />
                <span>Same-Day Priority Visits</span>
              </div>
              <div className="spec-about-highlight">
                <CheckCircle2 size={16} className="text-teal" />
                <span>Board-Certified Specialists</span>
              </div>
              <div className="spec-about-highlight">
                <CheckCircle2 size={16} className="text-teal" />
                <span>Workers&apos; Comp &amp; No-Fault</span>
              </div>
            </div>

            <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ borderRadius: 'var(--radius-pill)' }}
                onClick={() => openBookingModal()}
              >
                <CalendarCheck size={17} />
                <span>Schedule Consultation</span>
              </button>
              <a
                href={phoneHref}
                className="btn btn-outline-teal notranslate"
                style={{ borderRadius: 'var(--radius-pill)' }}
              >
                <Phone size={16} />
                <span>Call {phoneDisplay}</span>
              </a>
            </div>
          </div>

          <div className="spec-about-card">
            <div className="spec-about-media">
              <img
                src={about.image || '/assets/specialties/pain-management-1024x683.png'}
                alt={about.titlePrefix || hero.titlePrefix}
                className="spec-about-media__img"
              />
            </div>
            <div className="spec-about-card__footer">
              <div>
                <strong>{about.calloutTitle || '4.9 ★ Rated Network'}</strong>
                <span>{about.calloutSub || '30+ Tri-State Injury Clinics • Insurance Paperwork Handled'}</span>
              </div>
              <ShieldCheck size={22} className="text-teal" style={{ flexShrink: 0 }} />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Conditions / Covered Cases Grid */}
      {validConditions.length > 0 && (
        <section id="detail-conditions" className="section section--light">
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">{conditions.eyebrow || 'What We Treat'}</span>
              <h2>
                {conditions.titlePrefix || 'Conditions We'}{' '}
                <span className="text-teal">{conditions.titleAccent || 'Treat'}</span>
              </h2>
            </div>

            <div className="grid-3">
              {validConditions.map((cond, idx) => (
                <article key={cond.title} className="card condition-card">
                  <div className="condition-card__svg">
                    {cond.image ? (
                      <img
                        src={cond.image}
                        alt={cond.title}
                        style={{ width: 84, height: 84, objectFit: 'contain', borderRadius: 12 }}
                        loading="lazy"
                      />
                    ) : (
                      <ConditionSvgIcon title={cond.title} index={idx} />
                    )}
                  </div>
                  <h3>{cond.title}</h3>
                  <p>{cond.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. How It Works Timeline */}
      {validSteps.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">{steps.eyebrow || 'How It Works'}</span>
              <h2>
                {steps.titlePrefix || 'Your Path to'}{' '}
                <span className="text-teal">{steps.titleAccent || 'Recovery'}</span>
              </h2>
            </div>

            <div className="steps-timeline">
              {validSteps.map((step, i) => (
                <div key={step.title} className="step-item">
                  <div className="step-item__circle">{i + 1}</div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Dark Navy Stats Band */}
      <section className="section--navy" style={{ padding: '48px 0' }}>
        <div className="container">
          <div className="spec-stats-band">
            {validStats.map((st) => (
              <div key={st.label} className="spec-stats-band__item">
                <div className="spec-stats-band__val">{st.value}</div>
                <div className="spec-stats-band__label">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Frequently Asked Questions */}
      {validFaqs.length > 0 && (
        <section className="section">
          <div className="container container--narrow">
            <div style={{ marginBottom: 28 }}>
              <span className="eyebrow">Common Questions</span>
              <h2 style={{ fontSize: 'clamp(26px, 3.2vw, 36px)', marginBottom: 0 }}>
                Frequently <span className="text-teal">Asked</span>
              </h2>
            </div>

            <div className="faq-list">
              {validFaqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={`${faq.q}-${idx}`} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                    <button
                      type="button"
                      className="faq-item__trigger"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                    >
                      <span>{faq.q}</span>
                      {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                    </button>
                    {isOpen && (
                      <div
                        className="faq-item__body"
                        dangerouslySetInnerHTML={{ __html: sanitizeHtml(faq.a) }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 8. Related Pages Grid */}
      {relatedItems.length > 0 && (
        <section className="section section--light" style={{ paddingBottom: 0 }}>
          <div className="container">
            <div className="section-header">
              <h2>{related.heading || 'Related Care & Locations'}</h2>
            </div>
            <div className="grid-3">
              {relatedItems.map((rel) => (
                <Link key={rel.slug} to={`/${rel.slug}/`} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <span className="blog-card__cat">{rel.group}</span>
                  <h3 style={{ fontSize: 16.5, marginBottom: 8 }}>{rel.h1 || rel.name}</h3>
                  <p style={{ fontSize: 13.5, color: 'var(--color-text-muted)', marginBottom: 14 }}>
                    {rel.description}
                  </p>
                  <span
                    style={{
                      marginTop: 'auto',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 13.5,
                      fontWeight: 600,
                      color: 'var(--color-teal-600)',
                    }}
                  >
                    <span>Explore</span>
                    <ArrowRight size={14} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <CTABanner />
    </>
  );
}
