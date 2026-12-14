import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import SEO from '../components/SEO';
import Breadcrumbs from '../components/Breadcrumbs';
import AppointmentForm from '../components/AppointmentForm';
import PageFAQs from '../components/PageFAQs';
import { publicApi } from '../services/publicApi';

export default function AppointmentPage() {
  const [params] = useSearchParams();
  const providerName = params.get('provider') || '';
  const [pageData, setPageData] = useState(null);

  useEffect(() => {
    let active = true;
    publicApi
      .getPageContent('request-an-appointment')
      .then((d) => {
        if (active && d) setPageData(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const s = pageData?.sections || {};
  const steps = s.nextSteps?.length
    ? s.nextSteps
    : [
        'We verify your nearest clinic location and preferred appointment time.',
        "Our team confirms No-Fault, Workers' Comp, or insurance coverage.",
        'You receive same-day or next-day confirmation with your specialist.',
      ];

  return (
    <>
      <SEO
        title={pageData?.seo?.title || 'Request An Appointment - Instant Injury Doctor'}
        description={
          pageData?.seo?.description ||
          'Request a same-day or next-day appointment with a board-certified accident & injury doctor in NY, NJ, or CT.'
        }
        keywords={pageData?.seo?.keywords || ''}
        canonical={pageData?.seo?.canonical || ''}
        noIndex={Boolean(pageData?.seo?.noIndex)}
        image={pageData?.seo?.ogImage || undefined}
        schemaJson={pageData?.seo?.schemaJson || ''}
        path="/request-an-appointment/"
      />

      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Request An Appointment' }]} />
          <h1>{s.heroTitle || 'Request An Appointment'}</h1>
          <p>
            {s.heroSubtitle ||
              'Need an appointment? Complete the form below and our care coordinator will match you with a local specialist today.'}
          </p>
        </div>
      </section>

      <section className="section section--light">
        <div className="container content-split">
          <div>
            <AppointmentForm
              title={s.formTitle || 'Need an Appointment?'}
              subtitle={
                providerName
                  ? `Scheduling request for ${providerName}`
                  : s.formSubtitle || 'Same-day appointments available across NY, NJ, and CT.'
              }
              variant="full"
              defaultProvider={providerName}
            />
          </div>

          <aside style={{ display: 'grid', gap: 20 }}>
            <div className="card">
              <h3 style={{ marginBottom: 14 }}>{s.nextStepsTitle || 'What Happens Next?'}</h3>
              <ul style={{ display: 'grid', gap: 12, fontSize: 14.5 }}>
                {steps.map((step, idx) => (
                  <li key={idx} style={{ display: 'flex', gap: 10 }}>
                    {idx === steps.length - 1 ? (
                      <ShieldCheck size={18} className="text-teal" style={{ flexShrink: 0 }} />
                    ) : (
                      <CheckCircle2 size={18} className="text-teal" style={{ flexShrink: 0 }} />
                    )}
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <PageFAQs faqs={s.faqs} />
    </>
  );
}
