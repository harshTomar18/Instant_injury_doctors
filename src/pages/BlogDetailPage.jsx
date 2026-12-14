import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppointmentForm from '../components/AppointmentForm';
import BlogSidebar from '../components/BlogSidebar';
import Breadcrumbs from '../components/Breadcrumbs';
import CTABanner from '../components/CTABanner';
import SEO from '../components/SEO';
import { BLOG_CATEGORIES } from '../data/blogs';
import { publicApi } from '../services/publicApi';
import { sanitizeHtml } from '../utils/sanitize';

const SCRAPED_SIDEBAR_HEADINGS = new Set([
  'related posts',
  'recent posts',
  'recent comments',
  'categories',
]);

function renderContentBlocks(blocks) {
  if (!Array.isArray(blocks) || blocks.length === 0) return null;

  // Skip leading metadata <li> items (e.g., author/date/category scraped before the intro paragraph)
  let startIndex = 0;
  while (startIndex < blocks.length && blocks[startIndex]?.tag === 'li') {
    startIndex += 1;
  }

  const elements = [];
  let listItems = [];

  const flushList = (keyPrefix) => {
    if (listItems.length === 0) return;
    elements.push(
      <ul key={`ul-${keyPrefix}`}>
        {listItems.map((text, idx) => (
          <li key={idx}>{text}</li>
        ))}
      </ul>
    );
    listItems = [];
  };

  for (let i = startIndex; i < blocks.length; i += 1) {
    const block = blocks[i];
    if (!block) continue;
    const tag = (block.tag || 'p').toLowerCase();
    const text = (block.text || '').trim();
    if (!text) continue;

    if (
      (tag === 'h2' || tag === 'h3' || tag === 'h4') &&
      SCRAPED_SIDEBAR_HEADINGS.has(text.toLowerCase())
    ) {
      break;
    }

    if (tag === 'li') {
      listItems.push(text);
      continue;
    }

    flushList(i);
    if (tag === 'h2') elements.push(<h2 key={i}>{text}</h2>);
    else if (tag === 'h3') elements.push(<h3 key={i}>{text}</h3>);
    else if (tag === 'h4') elements.push(<h4 key={i}>{text}</h4>);
    else elements.push(<p key={i}>{text}</p>);
  }

  flushList('end');
  return elements;
}

export default function BlogDetailPage({ post: initialPost }) {
  const [livePost, setLivePost] = useState(null);

  useEffect(() => {
    let active = true;
    publicApi
      .getBlogBySlug(initialPost.slug)
      .then((doc) => {
        if (active && doc) setLivePost(doc);
      })
      .catch(() => {
        if (active) setLivePost(null);
      });
    return () => {
      active = false;
    };
  }, [initialPost.slug]);

  const post = livePost
    ? {
        ...initialPost,
        title: livePost.seo?.title || livePost.title || initialPost.title,
        h1: livePost.h1 || livePost.title || initialPost.h1,
        description: livePost.seo?.description || livePost.excerpt || initialPost.description,
        keywords: livePost.seo?.keywords || '',
        canonical: livePost.seo?.canonical || '',
        noIndex: Boolean(livePost.seo?.noIndex),
        schemaJson: livePost.seo?.schemaJson || '',
        category: livePost.category || initialPost.category,
        author: livePost.author || 'Instant Injury Doctors Editorial Team',
        publishedAt: livePost.publishedAt || livePost.createdAt || null,
        image: livePost.featuredImage || initialPost.image,
        contentHtml: livePost.contentHtml || '',
        content: livePost.contentBlocks?.length ? livePost.contentBlocks : initialPost.content,
      }
    : initialPost;

  const categoryObj = BLOG_CATEGORIES.find((c) => c.slug === post.category);
  const formattedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  return (
    <>
      <SEO
        title={post.title}
        description={post.description}
        keywords={post.keywords || ''}
        canonical={post.canonical || ''}
        noIndex={Boolean(post.noIndex)}
        schemaJson={post.schemaJson || ''}
        path={`/${post.slug}/`}
        image={post.image}
        type="article"
      />

      <section className="section section--light" style={{ paddingTop: 34 }}>
        <div className="container">
          <div style={{ marginBottom: 18 }}>
            <Breadcrumbs
              items={[
                { label: 'Blogs', to: '/blogs/' },
                ...(categoryObj
                  ? [{ label: categoryObj.name, to: `/category/${categoryObj.slug}/` }]
                  : []),
                { label: post.h1 },
              ]}
            />
          </div>

          <div className="blog-layout">
            <article
              className="prose"
              style={{
                background: 'var(--color-white)',
                border: '1px solid rgba(10, 31, 60, 0.08)',
                borderRadius: 'var(--radius-xl)',
                padding: 'clamp(22px, 3.5vw, 38px)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              {categoryObj && (
                <Link
                  to={`/category/${categoryObj.slug}/`}
                  style={{
                    display: 'inline-block',
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    textTransform: 'uppercase',
                    color: 'var(--color-teal-600)',
                    marginBottom: 10,
                    textDecoration: 'underline',
                  }}
                >
                  {categoryObj.name}
                </Link>
              )}

              <h1 style={{ fontSize: 'clamp(26px, 3.3vw, 36px)', lineHeight: 1.2, marginBottom: 12 }}>
                {post.h1}
              </h1>

              <div
                style={{
                  fontSize: 13.5,
                  color: 'var(--color-text-muted)',
                  fontStyle: 'italic',
                  marginBottom: 24,
                  paddingBottom: 16,
                  borderBottom: '1px solid var(--color-border-light)',
                }}
              >
                by {post.author || 'Instant Injury Doctors Editorial Team'}
                {formattedDate ? ` • ${formattedDate}` : ''}
              </div>

              {post.image && (
                <img
                  src={post.image}
                  alt={post.h1}
                  style={{
                    width: '100%',
                    maxHeight: 420,
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-lg)',
                    marginBottom: 28,
                  }}
                />
              )}

              {post.contentHtml ? (
                <div
                  className="rich-prose"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.contentHtml) }}
                />
              ) : (
                renderContentBlocks(post.content)
              )}

              <div style={{ marginTop: 36, paddingTop: 24, borderTop: '1px solid var(--color-border-light)' }}>
                <div style={{ maxWidth: 580 }}>
                  <AppointmentForm
                    title="Schedule Your Injury Evaluation"
                    subtitle="Same-day appointments available across NY, NJ, and CT."
                    variant="modal"
                  />
                </div>
              </div>
            </article>

            <BlogSidebar activeCategorySlug={post.category || ''} />
          </div>
        </div>
      </section>

      <CTABanner />
    </>
  );
}
