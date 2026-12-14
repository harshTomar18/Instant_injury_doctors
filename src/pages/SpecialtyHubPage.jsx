import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import Breadcrumbs from '../components/Breadcrumbs';
import SpecialtyCard from '../components/SpecialtyCard';
import CTABanner from '../components/CTABanner';
import PageFAQs from '../components/PageFAQs';
import { SPECIALTIES } from '../data/specialties';
import { LANDING_PAGES } from '../data/locations';
import { publicApi } from '../services/publicApi';

export default function SpecialtyHubPage() {
  const boroughPages = LANDING_PAGES.slice(0, 12);
  const [pageData, setPageData] = useState(null);

  useEffect(() => {
    let active = true;
    publicApi
      .getPageContent('specialty')
      .then((d) => {
        if (active && d) setPageData(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const s = pageData?.sections || {};
  const specialties = s.specialties?.length ? s.specialties : SPECIALTIES;

  return (
    <>
      <SEO
        title={pageData?.seo?.title || 'Specialty - Instant Injury Doctor'}
        description={
          pageData?.seo?.description ||
          'Explore Pain Management, Chiropractic Care, Orthopedics, and Physical Performance Therapy across our NY, NJ, and CT injury care network.'
        }
        keywords={pageData?.seo?.keywords || ''}
        canonical={pageData?.seo?.canonical || ''}
        noIndex={Boolean(pageData?.seo?.noIndex)}
        image={pageData?.seo?.ogImage || undefined}
        schemaJson={pageData?.seo?.schemaJson || ''}
        path="/specialty/"
      />

      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Specialty' }]} />
          <h1>{s.heroTitle || 'Our Medical Specialties'}</h1>
          <p>
            {s.heroSubtitle ||
              'Coordinated multidisciplinary injury care tailored to auto accidents, workplace injuries, and acute musculoskeletal pain.'}
          </p>
        </div>
      </section>

      <section className="section section--light">
        <div className="container">
          <div className="grid-2">
            {specialties.map((spec) => (
              <SpecialtyCard key={spec.id || spec.title} specialty={spec} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>{s.locationsTitle || 'Explore Care by Location & Case Type'}</h2>
            <p>
              {s.locationsSubtitle ||
                "Find specialized No-Fault, Workers' Compensation, and injury clinics near you."}
            </p>
          </div>
          <div className="grid-3">
            {boroughPages.map((lp) => (
              <Link key={lp.slug} to={`/${lp.slug}/`} className="card">
                <span className="blog-card__cat">{lp.group}</span>
                <h3 style={{ fontSize: 17, marginBottom: 6 }}>{lp.h1}</h3>
                <p style={{ fontSize: 13.5, color: 'var(--color-text-muted)', marginBottom: 0 }}>
                  {lp.description || 'Same-day appointments and coordinated injury care.'}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <PageFAQs faqs={s.faqs} />

      <CTABanner />
    </>
  );
}
