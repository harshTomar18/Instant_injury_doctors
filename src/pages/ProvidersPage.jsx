import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import SEO from '../components/SEO';
import Breadcrumbs from '../components/Breadcrumbs';
import ProviderCard from '../components/ProviderCard';
import CTABanner from '../components/CTABanner';
import PageFAQs from '../components/PageFAQs';
import { PROVIDERS } from '../data/providers';
import { publicApi } from '../services/publicApi';

const SPECIALTY_TABS = [
  'All',
  'Pain Management',
  'Chiropractic',
  'Orthopedics',
  'Physical Therapy',
];

export default function ProvidersPage() {
  const [providers, setProviders] = useState(PROVIDERS);
  const [pageData, setPageData] = useState(null);
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [selectedBorough, setSelectedBorough] = useState('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    publicApi
      .getPageContent('providers')
      .then((d) => {
        if (active && d) setPageData(d);
      })
      .catch(() => {});
    publicApi
      .getProviders({ limit: 200 })
      .then((res) => {
        if (active && Array.isArray(res?.data) && res.data.length > 0) {
          setProviders(res.data);
        }
      })
      .catch(() => {
        // Fallback to local seeded snapshot if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const boroughs = useMemo(() => {
    const set = new Set(providers.map((p) => p.borough).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [providers]);

  const filtered = useMemo(() => {
    return providers.filter((p) => {
      const matchesSpec =
        selectedSpecialty === 'All' ||
        p.specialty.toLowerCase().includes(selectedSpecialty.toLowerCase()) ||
        (selectedSpecialty === 'Chiropractic' &&
          p.specialty.toLowerCase().includes('chiropractor')) ||
        (selectedSpecialty === 'Orthopedics' &&
          p.specialty.toLowerCase().includes('orthopedic'));

      const matchesBorough = selectedBorough === 'All' || p.borough === selectedBorough;

      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.specialty.toLowerCase().includes(q) ||
        p.borough.toLowerCase().includes(q);

      return matchesSpec && matchesBorough && matchesQuery;
    });
  }, [providers, selectedSpecialty, selectedBorough, query]);

  const s = pageData?.sections || {};

  return (
    <>
      <SEO
        title={pageData?.seo?.title || 'Providers - Instant Injury Doctor'}
        description={
          pageData?.seo?.description ||
          'Browse 48+ verified, board-certified pain management specialists, chiropractors, orthopedic doctors, and physical therapists across NY, NJ, and CT.'
        }
        keywords={pageData?.seo?.keywords || ''}
        canonical={pageData?.seo?.canonical || ''}
        noIndex={Boolean(pageData?.seo?.noIndex)}
        image={pageData?.seo?.ogImage || undefined}
        schemaJson={pageData?.seo?.schemaJson || ''}
        path="/providers/"
      />

      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Providers' }]} />
          <h1>{s.heroTitle || 'Meet Our Providers'}</h1>
          <p>
            {s.heroSubtitle ||
              'Board-certified specialists committed to delivering the highest quality injury care across NY, NJ, and CT.'}
          </p>
        </div>
      </section>

      <section className="section section--light">
        <div className="container">
          <div className="filter-bar">
            <div className="filter-tabs" role="tablist" aria-label="Filter by specialty">
              {SPECIALTY_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`filter-tab${selectedSpecialty === tab ? ' is-active' : ''}`}
                  onClick={() => setSelectedSpecialty(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="filter-controls">
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-muted)',
                  }}
                />
                <input
                  type="search"
                  className="form-input"
                  style={{ paddingLeft: 36, minWidth: 220 }}
                  placeholder="Search doctor or location..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search providers"
                />
              </div>

              <select
                className="form-select"
                style={{ width: 'auto', minWidth: 160 }}
                value={selectedBorough}
                onChange={(e) => setSelectedBorough(e.target.value)}
                aria-label="Filter by borough or location"
              >
                {boroughs.map((b) => (
                  <option key={b} value={b}>
                    {b === 'All' ? 'All Locations' : b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 20 }}>
            Showing <strong>{filtered.length}</strong> of {providers.length} verified specialists
          </p>

          {filtered.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              <h3>No matching providers found</h3>
              <p>Try clearing your search or selecting &ldquo;All&rdquo; locations.</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setSelectedSpecialty('All');
                  setSelectedBorough('All');
                  setQuery('');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid-3">
              {filtered.map((provider) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))}
            </div>
          )}
        </div>
      </section>

      <PageFAQs faqs={s.faqs} />

      <CTABanner />
    </>
  );
}
