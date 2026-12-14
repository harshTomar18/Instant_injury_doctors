import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Loader2, Mail, Phone, Send } from 'lucide-react';
import { FaFacebookF, FaInstagram } from 'react-icons/fa';
import SEO from '../components/SEO';
import Breadcrumbs from '../components/Breadcrumbs';
import CTABanner from '../components/CTABanner';
import PageFAQs from '../components/PageFAQs';
import { SITE_CONFIG } from '../data/navigation';
import { publicApi } from '../services/publicApi';

export default function ContactPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pageData, setPageData] = useState(null);

  useEffect(() => {
    let active = true;
    publicApi
      .getPageContent('contact-us')
      .then((d) => {
        if (active && d) setPageData(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const s = pageData?.sections || {};

  const validate = () => {
    const next = {};
    if (!form.firstName.trim()) next.firstName = 'First name is required.';
    if (!form.lastName.trim()) next.lastName = 'Last name is required.';
    if (!/^\d{10}$/.test(form.phone.trim())) next.phone = 'Phone number must be exactly 10 digits.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address (e.g. name@example.com).';
    }
    if (!form.message.trim()) next.message = 'Please enter your message.';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (Object.keys(v).length > 0) {
      setErrors(v);
      return;
    }
    setErrors({});
    setServerError('');
    setSubmitting(true);
    try {
      await publicApi.submitAppointment({
        patientName: `${form.firstName} ${form.lastName}`,
        phone: form.phone,
        email: form.email,
        caseType: 'General Inquiry',
        message: form.message,
        sourcePage: '/contact-us/',
      });
      navigate('/thank-you/', { state: { name: `${form.firstName} ${form.lastName}` } });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const update = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }));

  return (
    <>
      <SEO
        title={pageData?.seo?.title || 'Contact Us - Instant Injury Doctor'}
        description={
          pageData?.seo?.description ||
          'Have a question? Our friendly team is ready to help you Monday through Friday, 8:30 AM to 6 PM. Call 1-888-669-1947 or send us a message.'
        }
        keywords={pageData?.seo?.keywords || ''}
        canonical={pageData?.seo?.canonical || ''}
        noIndex={Boolean(pageData?.seo?.noIndex)}
        image={pageData?.seo?.ogImage || undefined}
        schemaJson={pageData?.seo?.schemaJson || ''}
        path="/contact-us/"
      />

      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Contact Us' }]} />
          <span className="eyebrow eyebrow--dark">{s.heroBadge || 'Connect with Us'}</span>
          <h1>{s.heroTitle || 'Contact Us'}</h1>
          <p>
            {s.heroSubtitle ||
              'Have a question? Our friendly team is ready to help you Monday through Friday, 8:30 AM to 6 PM.'}
          </p>
        </div>
      </section>

      <section className="section section--light">
        <div className="container content-split content-split--contact">
          <aside style={{ minWidth: 0 }}>
            <div className="card" style={{ padding: 'clamp(18px, 3vw, 28px)' }}>
              <h2 style={{ fontSize: 22, marginBottom: 20 }}>
                {s.infoTitle || 'Contact Information'}
              </h2>

              <div style={{ display: 'grid', gap: 18 }}>
                <a href={SITE_CONFIG.phoneHref} className="diff-card" style={{ alignItems: 'center' }}>
                  <div className="diff-card__icon">
                    <Phone size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Phone</div>
                    <strong>{SITE_CONFIG.phoneDisplay}</strong>
                  </div>
                </a>

                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="diff-card"
                  style={{ alignItems: 'center' }}
                >
                  <div className="diff-card__icon">
                    <Mail size={20} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Email</div>
                    <strong style={{ overflowWrap: 'anywhere' }}>{SITE_CONFIG.email}</strong>
                  </div>
                </a>

                <div className="diff-card" style={{ alignItems: 'center' }}>
                  <div className="diff-card__icon">
                    <Clock size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Hours</div>
                    <strong>{SITE_CONFIG.hours}</strong>
                  </div>
                </div>
              </div>

              <div
                className="contact-mobile-hide"
                style={{
                  marginTop: 26,
                  paddingTop: 20,
                  borderTop: '1px solid var(--color-border-light)',
                }}
              >
                <div
                  style={{
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: 'var(--color-navy-900)',
                    marginBottom: 12,
                  }}
                >
                  {s.followTitle || 'Follow Us'}
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <a
                    href={SITE_CONFIG.socials.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-teal btn-sm"
                  >
                    <FaFacebookF size={14} />
                    <span>Facebook</span>
                  </a>
                  <a
                    href={SITE_CONFIG.socials.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-teal btn-sm"
                  >
                    <FaInstagram size={15} />
                    <span>Instagram</span>
                  </a>
                </div>
              </div>
            </div>
          </aside>

          <form className="form-card" onSubmit={handleSubmit} noValidate>
            <span className="eyebrow">{s.formBadge || 'Connect with Us'}</span>
            <h2 className="form-card__title">{s.formTitle || 'Send Us a Message'}</h2>
            <p className="form-card__sub">
              {s.formSubtitle || "We'll get back to you within one business day."}
              <span className="contact-mobile-hide">
                {' '}If your inquiry is related to an appointment request, please use our{' '}
                <Link
                  to="/request-an-appointment/"
                  style={{ color: 'var(--color-teal-600)', fontWeight: 600 }}
                >
                  Appointment Request Form
                </Link>
                .
              </span>
            </p>

            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="c-first">
                  First Name *
                </label>
                <input
                  id="c-first"
                  type="text"
                  className="form-input"
                  placeholder="Enter First Name"
                  value={form.firstName}
                  onChange={update('firstName')}
                />
                {errors.firstName && <span className="form-error">{errors.firstName}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="c-last">
                  Last Name *
                </label>
                <input
                  id="c-last"
                  type="text"
                  className="form-input"
                  placeholder="Enter Last Name"
                  value={form.lastName}
                  onChange={update('lastName')}
                />
                {errors.lastName && <span className="form-error">{errors.lastName}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="c-phone">
                  Phone Number *
                </label>
                <input
                  id="c-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  className="form-input"
                  placeholder="10-digit Phone No."
                  value={form.phone}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                    }))
                  }
                />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="c-email">
                  Email *
                </label>
                <input
                  id="c-email"
                  type="email"
                  className="form-input"
                  placeholder="Enter Email"
                  value={form.email}
                  onChange={update('email')}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-field form-field--full">
                <label className="form-label" htmlFor="c-msg">
                  Message *
                </label>
                <textarea
                  id="c-msg"
                  rows={5}
                  className="form-textarea"
                  placeholder="Message"
                  value={form.message}
                  onChange={update('message')}
                />
                {errors.message && <span className="form-error">{errors.message}</span>}
              </div>

              <div className="form-field form-field--full">
                {serverError && (
                  <div className="form-error" style={{ marginBottom: 8 }}>
                    {serverError}
                  </div>
                )}
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ borderRadius: 'var(--radius-pill)' }}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={18} />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      <div className="contact-mobile-hide">
        <PageFAQs faqs={s.faqs} />
        <CTABanner />
      </div>
    </>
  );
}
