import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import BlogSidebar from '../components/BlogSidebar';
import Breadcrumbs from '../components/Breadcrumbs';
import CTABanner from '../components/CTABanner';
import PageFAQs from '../components/PageFAQs';
import SEO from '../components/SEO';
import { BLOG_CATEGORIES, BLOG_POSTS } from '../data/blogs';
import { publicApi } from '../services/publicApi';

export default function BlogsPage() {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [allPosts, setAllPosts] = useState(BLOG_POSTS);
  const [pageData, setPageData] = useState(null);
  const activeCategory = BLOG_CATEGORIES.find((c) => c.slug === categorySlug);

  const handleSearchChange = (val) => {
    setSearchParams(val ? { q: val } : {}, { replace: true });
  };

  useEffect(() => {
    let active = true;
    publicApi
      .getPageContent('blogs')
      .then((d) => {
        if (active && d) setPageData(d);
      })
      .catch(() => {});
    publicApi
      .getBlogs({ limit: 100 })
      .then((res) => {
        if (active && Array.isArray(res?.data) && res.data.length > 0) {
          setAllPosts(
            res.data.map((b) => ({
              slug: b.slug,
              title: b.title,
              h1: b.h1 || b.title,
              description: b.excerpt || b.seo?.description || '',
              category: b.category,
              author: b.author || 'Instant Injury Doctors Editorial Team',
              publishedAt: b.publishedAt || b.createdAt,
              image: b.featuredImage || '/assets/specialties/pain-management-1024x683.png',
            }))
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const posts = useMemo(() => {
    const byCat = activeCategory
      ? allPosts.filter((p) => p.category === activeCategory.slug)
      : allPosts;
    const q = query.trim().toLowerCase();
    if (!q) return byCat;
    return byCat.filter(
      (p) =>
        String(p.h1 || p.title).toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q)
    );
  }, [allPosts, activeCategory, query]);

  const s = pageData?.sections || {};
  const pageTitle = activeCategory
    ? `${activeCategory.name} - Instant Injury Doctor`
    : pageData?.seo?.title || 'Blogs - Instant Injury Doctor';

  return (
    <>
      <SEO
        title={pageTitle}
        description={
          pageData?.seo?.description ||
          "Medical guides and recovery resources on pain management, chiropractic care, orthopedics, physical therapy, No-Fault, and Workers' Compensation."
        }
        keywords={pageData?.seo?.keywords || ''}
        canonical={activeCategory ? '' : pageData?.seo?.canonical || ''}
        noIndex={Boolean(pageData?.seo?.noIndex)}
        image={pageData?.seo?.ogImage || undefined}
        schemaJson={activeCategory ? '' : pageData?.seo?.schemaJson || ''}
        path={activeCategory ? `/category/${activeCategory.slug}/` : '/blogs/'}
      />

      <section className="page-hero">
        <div className="container">
          <Breadcrumbs
            items={
              activeCategory
                ? [{ label: 'Blogs', to: '/blogs/' }, { label: activeCategory.name }]
                : [{ label: 'Blogs' }]
            }
          />
          <h1>{activeCategory ? activeCategory.name : s.heroTitle || 'Injury Care & Recovery Blog'}</h1>
          <p>
            {s.heroSubtitle ||
              "Expert guidance on accident recovery, Workers' Compensation, No-Fault care, and choosing the right specialist."}
          </p>
        </div>
      </section>

      <section className="section section--light">
        <div className="container">
          <div className="blog-layout">
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 20,
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: 14, color: 'var(--color-text-muted)', fontWeight: 600 }}>
                  {posts.length} {posts.length === 1 ? 'article' : 'articles'}
                  {activeCategory ? ` in ${activeCategory.name}` : ''}
                </span>
                {(activeCategory || query) && (
                  <Link
                    to="/blogs/"
                    onClick={() => setSearchParams({})}
                    style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-teal-600)' }}
                  >
                    Clear filters
                  </Link>
                )}
              </div>

              <div className="grid-2" style={{ gap: 24 }}>
                {posts.map((post) => {
                  const catName =
                    BLOG_CATEGORIES.find((c) => c.slug === post.category)?.name || 'Injury Care';
                  return (
                    <article
                      key={post.slug}
                      className="card blog-card"
                      style={{
                        padding: 0,
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        height: '100%',
                      }}
                    >
                      <Link to={`/${post.slug}/`} style={{ display: 'block', overflow: 'hidden' }}>
                        <img
                          src={post.image}
                          alt={post.h1}
                          className="blog-card__img"
                          style={{ width: '100%', height: 210, objectFit: 'cover', display: 'block' }}
                          loading="lazy"
                        />
                      </Link>
                      <div
                        className="blog-card__body"
                        style={{
                          padding: '20px 22px 22px',
                          display: 'flex',
                          flexDirection: 'column',
                          flex: 1,
                        }}
                      >
                        <span
                          className="blog-card__cat"
                          style={{
                            textTransform: 'uppercase',
                            letterSpacing: '0.06em',
                            fontSize: 11.5,
                            marginBottom: 8,
                          }}
                        >
                          {catName}
                        </span>
                        <h3 style={{ fontSize: 18, lineHeight: 1.35, marginBottom: 8 }}>
                          <Link to={`/${post.slug}/`}>{post.h1}</Link>
                        </h3>
                        <div
                          style={{
                            fontSize: 12.5,
                            color: 'var(--color-text-muted)',
                            fontStyle: 'italic',
                            marginBottom: 10,
                          }}
                        >
                          by {post.author || 'Instant Injury Doctors Editorial Team'}
                        </div>
                        <p
                          style={{
                            fontSize: 13.5,
                            lineHeight: 1.6,
                            color: 'var(--color-text-body)',
                            marginBottom: 18,
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {post.description}
                        </p>
                        <div style={{ marginTop: 'auto' }}>
                          <Link
                            to={`/${post.slug}/`}
                            className="btn btn-primary btn-sm"
                            style={{ borderRadius: 'var(--radius-pill)', padding: '9px 20px' }}
                          >
                            READ MORE
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <BlogSidebar
              activeCategorySlug={activeCategory?.slug || ''}
              searchValue={query}
              onSearchChange={handleSearchChange}
              postsProp={allPosts}
            />
          </div>
        </div>
      </section>

      <PageFAQs faqs={s.faqs} />
      <CTABanner />
    </>
  );
}
