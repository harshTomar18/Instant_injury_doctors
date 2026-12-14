import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import CTABanner from '../components/CTABanner';
import PageFAQs from '../components/PageFAQs';
import SEO from '../components/SEO';
import { LANDING_PAGES } from '../data/locations';
import { publicApi } from '../services/publicApi';

const EXCLUDED_SLUGS = new Set(['workers-compensation-doctors-new-york', 'no-fault-doctor']);

export default function LocationsPage() {
  const [pageData, setPageData] = useState(null);
  const [locations, setLocations] = useState(
    LANDING_PAGES.filter((lp) => !EXCLUDED_SLUGS.has(lp.slug))
  );
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    publicApi
      .getPageContent('locations')
      .then((d) => {
        if (active && d) setPageData(d);
      })
      .catch(() => {});

    publicApi
      .getLocationPages({ limit: 120 })
      .then((res) => {
        if (active && Array.isArray(res?.data) && res.data.length > 0) {
          setLocations(res.data.filter((l) => l?.slug && !EXCLUDED_SLUGS.has(l.slug)));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = locations.filter((l) => {
      const title = String(l.name || l.h1 || l.hero?.h1 || l.slug).toLowerCase();
      const desc = String(l.description || l.seo?.description || l.hero?.lead || '').toLowerCase();
      return (
        !q ||
        title.includes(q) ||
        desc.includes(q) ||
        String(l.location || '').toLowerCase().includes(q) ||
        String(l.group || '').toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      const tA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const tB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return tB - tA;
    });
  }, [locations, query]);

  const s = pageData?.sections || {};

  return (
    <>
      <SEO
        title={pageData?.seo?.title || 'Locations - Instant Injury Doctor'}
        description={
          pageData?.seo?.description ||
          "Browse all 30+ Instant Injury Doctors clinic locations across New York, Manhattan, Brooklyn, Queens, The Bronx, Staten Island, and Long Island."
        }
        keywords={pageData?.seo?.keywords || ''}
        canonical={pageData?.seo?.canonical || ''}
        noIndex={Boolean(pageData?.seo?.noIndex)}
        image={pageData?.seo?.ogImage || undefined}
        schemaJson={pageData?.seo?.schemaJson || ''}
        path="/locations/"
      />

      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Locations' }]} />
          <h1>{s.heroTitle || 'Our Injury Care Locations'}</h1>
          <p>
            {s.heroSubtitle ||
              'Find same-day No-Fault, Workers’ Compensation, and accident injury specialists across NY, NJ, and CT.'}
          </p>
        </div>
      </section>

      <section className="section section--light">
        <div className="container">
          <div className="section-header" style={{ marginBottom: 24 }}>
            <h2>{s.gridTitle || 'Explore Clinics by Location & Case Type'}</h2>
            <p>
              {s.gridSubtitle ||
                'Select a borough, city, or injury specialty location below to view accepted insurance, doctors, and same-day availability.'}
            </p>
          </div>

          <div className="filter-bar" style={{ marginBottom: 28, justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: 420 }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-text-muted)',
                }}
              />
              <input
                type="search"
                className="form-input"
                style={{ paddingLeft: 38 }}
                placeholder="Search borough, city, or injury type..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--color-text-muted)', fontWeight: 600 }}>
              Showing {filtered.length} location{filtered.length === 1 ? '' : 's'} (latest first)
            </div>
          </div>

          <div className="grid-3">
            {filtered.map((lp) => {
              const title = lp.name || lp.h1 || lp.hero?.h1 || lp.slug;
              const desc =
                lp.description ||
                lp.seo?.description ||
                lp.hero?.lead ||
                'Same-day appointments and coordinated injury care.';
              const imgSrc =
                lp.hero?.image ||
                lp.heroImage ||
                lp.seo?.ogImage ||
                '/assets/specialties/pain-management-1024x683.png';

              return (
                <Link
                  key={lp.slug}
                  to={`/${lp.slug}/`}
                  className="card"
                  style={{
                    padding: 0,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                  }}
                >
                  <div style={{ position: 'relative', height: 185, overflow: 'hidden', background: '#0a1f3c' }}>
                    <img
                      src={imgSrc}
                      alt={title}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  </div>

                  <div
                    style={{
                      padding: '18px 20px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        marginBottom: 8,
                      }}
                    >
                      <span className="blog-card__cat">{lp.group || 'Location'}</span>
                      <MapPin size={15} className="text-teal" style={{ flexShrink: 0 }} />
                    </div>

                    <h3
                      style={{
                        fontSize: 17,
                        lineHeight: 1.35,
                        marginBottom: 8,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {title}
                    </h3>

                    <p
                      style={{
                        fontSize: 13.5,
                        lineHeight: 1.55,
                        color: 'var(--color-text-muted)',
                        marginBottom: 16,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {desc}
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
                      <span>View Location</span>
                      <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <PageFAQs faqs={s.faqs} />
      <CTABanner />
    </>
  );
}
