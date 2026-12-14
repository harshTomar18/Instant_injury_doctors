import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarCheck } from 'lucide-react';
import { BLOG_CATEGORIES, BLOG_POSTS } from '../data/blogs';
import { useBookingModal } from '../context/bookingModalHook';
import { publicApi } from '../services/publicApi';

export default function BlogSidebar({
  activeCategorySlug = '',
  searchValue = '',
  onSearchChange,
  postsProp,
}) {
  const navigate = useNavigate();
  const { openBookingModal } = useBookingModal();
  const [localQuery, setLocalQuery] = useState(searchValue);
  const [apiPosts, setApiPosts] = useState(BLOG_POSTS);
  const [apiCategories, setApiCategories] = useState(BLOG_CATEGORIES);
  const inputValue = onSearchChange ? searchValue : localQuery;

  useEffect(() => {
    let active = true;
    if (!postsProp) {
      publicApi
        .getBlogs({ limit: 100 })
        .then((res) => {
          if (active && Array.isArray(res?.data) && res.data.length > 0) {
            setApiPosts(res.data);
          }
        })
        .catch(() => {});
    }
    publicApi
      .getCategories()
      .then((cats) => {
        if (active && Array.isArray(cats) && cats.length > 0) {
          setApiCategories(cats);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [postsProp]);

  const allPosts = postsProp?.length ? postsProp : apiPosts;
  const recentPosts = useMemo(() => allPosts.slice(0, 5), [allPosts]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const p of allPosts) {
      const cat = p.category || 'general';
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [allPosts]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearchChange) {
      onSearchChange(inputValue);
    } else {
      const q = inputValue.trim();
      navigate(q ? `/blogs/?q=${encodeURIComponent(q)}` : '/blogs/');
    }
  };

  return (
    <aside className="blog-sidebar">
      <div className="blog-sidebar-card">
        <form className="blog-search-form" onSubmit={handleSubmit}>
          <input
            type="search"
            className="form-input"
            placeholder="Search articles..."
            value={inputValue}
            onChange={(e) => {
              setLocalQuery(e.target.value);
              if (onSearchChange) onSearchChange(e.target.value);
            }}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            Search
          </button>
        </form>
      </div>

      <div className="blog-sidebar-card">
        <h3>Recent Posts</h3>
        <ul className="blog-recent-list">
          {recentPosts.map((p) => (
            <li key={p.slug}>
              <Link to={`/${p.slug}/`} className="blog-recent-link">
                {p.h1 || p.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="blog-sidebar-card">
        <h3>Categories</h3>
        <ul className="blog-cat-list">
          {apiCategories.map((cat) => {
            const count = categoryCounts[cat.slug] || 0;
            return (
              <li key={cat.slug}>
                <Link
                  to={`/category/${cat.slug}/`}
                  className={`blog-cat-link${activeCategorySlug === cat.slug ? ' is-active' : ''}`}
                >
                  <span>{cat.name}</span>
                  <span>({count})</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div
        className="blog-sidebar-card"
        style={{
          background: 'var(--gradient-brand-dark)',
          color: '#ffffff',
          borderColor: 'transparent',
        }}
      >
        <h3 style={{ color: '#ffffff', borderBottomColor: 'rgba(255,255,255,0.16)' }}>
          Need Same-Day Care?
        </h3>
        <p style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.84)', marginBottom: 16 }}>
          Get matched with a board-certified accident &amp; injury doctor today.
        </p>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          style={{ width: '100%' }}
          onClick={() => openBookingModal()}
        >
          <CalendarCheck size={16} />
          <span>Book Appointment</span>
        </button>
      </div>
    </aside>
  );
}
