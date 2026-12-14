import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Home, Users } from 'lucide-react';
import SEO from '../components/SEO';
import { publicApi } from '../services/publicApi';

export default function ThankYouPage() {
  const { state } = useLocation();
  const patientName = state?.name;
  const [pageData, setPageData] = useState(null);

  useEffect(() => {
    let active = true;
    publicApi
      .getPageContent('thank-you')
      .then((d) => {
        if (active && d) setPageData(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const s = pageData?.sections || {};

  return (
    <>
      <SEO
        title={pageData?.seo?.title || 'Thank You - Instant Injury Doctor'}
        description={
          pageData?.seo?.description ||
          'Thank you for contacting Instant Injury Doctors. Our care coordination team will reach out shortly.'
        }
        keywords={pageData?.seo?.keywords || ''}
        canonical={pageData?.seo?.canonical || ''}
        noIndex={Boolean(pageData?.seo?.noIndex)}
        image={pageData?.seo?.ogImage || undefined}
        schemaJson={pageData?.seo?.schemaJson || ''}
        path="/thank-you/"
      />

      <section className="section section--light" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
        <div className="container container--narrow">
          <div className="card" style={{ textAlign: 'center', padding: '48px 32px' }}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                background: 'var(--color-teal-100)',
                color: 'var(--color-teal-600)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
              }}
            >
              <CheckCircle2 size={36} />
            </div>
            <h1>
              {s.heroTitle || 'Thank You'}
              {patientName ? `, ${patientName}` : ''}!
            </h1>
            <p style={{ maxWidth: 560, margin: '0 auto 28px', fontSize: 16.5 }}>
              {s.heroSubtitle ||
                'Your request has been received. A care coordinator from Instant Injury Doctors will contact you shortly to confirm your appointment and insurance details.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
              <Link to="/" className="btn btn-primary">
                <Home size={17} />
                <span>Back to Home</span>
              </Link>
              <Link to="/providers/" className="btn btn-outline-teal">
                <Users size={17} />
                <span>Browse Providers</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
