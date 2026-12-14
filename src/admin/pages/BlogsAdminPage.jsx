import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Code2, Edit, Plus, Trash2, Upload } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { useSite } from '../../context/siteHook';
import { generatePageSeoAndSchema } from '../utils/seoGenerator';
import AdminTable from '../components/AdminTable';
import ConfirmDialog from '../components/ConfirmDialog';
import RichTextEditor from '../components/RichTextEditor';
import SearchFilter from '../components/SearchFilter';

const EMPTY_BLOG = {
  title: '',
  slug: '',
  category: 'pain-management',
  excerpt: '',
  contentHtml: '',
  featuredImage: '',
  status: 'draft',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  seoCanonical: '',
  seoNoIndex: false,
  seoSchemaJson: '',
};

export default function BlogsAdminPage() {
  const { settings } = useSite();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_BLOG);
  const [confirmId, setConfirmId] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const items = await adminApi.listBlogs({ search });
    setRows(items || []);
  }, [search]);

  useEffect(() => {
    let active = true;
    adminApi.listBlogs({ search }).then((items) => {
      if (active) setRows(items || []);
    });
    return () => {
      active = false;
    };
  }, [search]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const media = await adminApi.uploadMedia(file, form.title || 'Blog image');
      setForm((prev) => ({ ...prev, featuredImage: media.url }));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      slug: form.slug || undefined,
      category: form.category,
      excerpt: form.excerpt,
      contentHtml: form.contentHtml,
      featuredImage: form.featuredImage,
      status: form.status,
      seo: {
        title: form.seoTitle || form.title,
        description: form.seoDescription || form.excerpt,
        keywords: form.seoKeywords,
        canonical: form.seoCanonical,
        noIndex: form.seoNoIndex,
        schemaJson: form.seoSchemaJson,
        ogImage: form.featuredImage,
      },
    };
    if (editing) await adminApi.updateBlog(editing._id, payload);
    else await adminApi.createBlog(payload);
    setModalOpen(false);
    load();
  };

  if (modalOpen) {
    return (
      <div>
        <div className="admin-page-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setModalOpen(false)}>
              <ArrowLeft size={16} />
              <span>Back to Blogs</span>
            </button>
            <div>
              <h1>{editing ? 'Edit Article' : 'New Article'}</h1>
              <p>{editing ? `/${editing.slug}/` : 'Create and interlink a new blog article.'}</p>
            </div>
          </div>
        </div>

        <div className="admin-card">
          <form onSubmit={handleSave} className="admin-form-grid">
            <div className="admin-field admin-field--full">
              <label className="admin-label">Title</label>
              <input className="admin-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="admin-field">
              <label className="admin-label">Slug</label>
              <input className="admin-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-from-title" />
            </div>
            <div className="admin-field">
              <label className="admin-label">Category</label>
              <input className="admin-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">Status</label>
              <select className="admin-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="admin-field">
              <label className="admin-label">Featured Image (Upload or URL)</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="admin-input" value={form.featuredImage} onChange={(e) => setForm({ ...form, featuredImage: e.target.value })} />
                <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={15} />
                  <span>{uploading ? '...' : 'Upload'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleImageUpload} hidden />
                </label>
              </div>
              {form.featuredImage && (
                <img src={form.featuredImage} alt="Preview" style={{ width: 140, height: 84, objectFit: 'cover', borderRadius: 8, marginTop: 8, border: '1px solid var(--color-border)' }} />
              )}
            </div>
            <div className="admin-field">
              <label className="admin-label">SEO Title</label>
              <input className="admin-input" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">SEO Description / Excerpt</label>
              <input className="admin-input" value={form.seoDescription || form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value, seoDescription: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">Canonical URL (optional override)</label>
              <input className="admin-input" value={form.seoCanonical} onChange={(e) => setForm({ ...form, seoCanonical: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">Meta Keywords (comma-separated)</label>
              <input className="admin-input" value={form.seoKeywords} onChange={(e) => setForm({ ...form, seoKeywords: e.target.value })} />
            </div>
            <div className="admin-field admin-field--full">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="admin-label">Schema JSON-LD</label>
                <button
                  type="button"
                  className="btn btn-outline-teal btn-sm"
                  onClick={async () => {
                    const payload = {
                      type: 'blog',
                      slug: form.slug || form.title,
                      title: form.seoTitle || form.title,
                      description: form.seoDescription || form.excerpt,
                      category: form.category,
                      image: form.featuredImage,
                    };
                    let generated;
                    try {
                      generated = await adminApi.generateSeo(payload);
                    } catch {
                      generated = generatePageSeoAndSchema({ ...payload, site: settings });
                    }
                    setForm((prev) => ({
                      ...prev,
                      seoCanonical: prev.seoCanonical || generated.canonical,
                      seoKeywords: prev.seoKeywords || generated.keywords,
                      seoSchemaJson: generated.schemaJson,
                    }));
                  }}
                >
                  <Code2 size={15} />
                  <span>Auto-Generate SEO &amp; Schema</span>
                </button>
              </div>
              <textarea rows={6} className="admin-textarea" style={{ fontFamily: 'monospace', fontSize: 13 }} value={form.seoSchemaJson} onChange={(e) => setForm({ ...form, seoSchemaJson: e.target.value })} />
            </div>
            <div className="admin-field admin-field--full">
              <label className="admin-label">Article Content (Rich Text &amp; Internal Linking)</label>
              <RichTextEditor value={form.contentHtml} onChange={(html) => setForm((prev) => ({ ...prev, contentHtml: html }))} />
            </div>
            <div className="admin-field admin-field--full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm">Save Article</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Blogs</h1>
          <p>Create, schedule, publish, upload featured images, and interlink articles.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            setEditing(null);
            setForm(EMPTY_BLOG);
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          <span>New Article</span>
        </button>
      </div>

      <div className="admin-card">
        <SearchFilter search={search} onSearch={setSearch} placeholder="Search articles..." />
        <AdminTable
          columns={[
            { key: 'title', label: 'Title' },
            { key: 'category', label: 'Category' },
            {
              key: 'status',
              label: 'Status',
              render: (r) => (
                <span className={`admin-badge ${r.status === 'published' ? 'admin-badge--success' : 'admin-badge--warn'}`}>
                  {r.status}
                </span>
              ),
            },
            {
              key: 'actions',
              label: 'Actions',
              render: (r) => (
                <div className="admin-table__actions">
                  <button
                    type="button"
                    className="admin-action-btn"
                    title="Edit"
                    aria-label="Edit blog"
                    onClick={() => {
                      setEditing(r);
                      const initialHtml =
                        r.contentHtml ||
                        (r.contentBlocks || [])
                          .map((b) => `<${b.tag === 'li' ? 'p' : b.tag || 'p'}>${b.text}</${b.tag === 'li' ? 'p' : b.tag || 'p'}>`)
                          .join('');
                      setForm({
                        title: r.title,
                        slug: r.slug,
                        category: r.category,
                        excerpt: r.excerpt || '',
                        contentHtml: initialHtml,
                        featuredImage: r.featuredImage || '',
                        status: r.status,
                        seoTitle: r.seo?.title || '',
                        seoDescription: r.seo?.description || '',
                        seoKeywords: r.seo?.keywords || '',
                        seoCanonical: r.seo?.canonical || '',
                        seoNoIndex: Boolean(r.seo?.noIndex),
                        seoSchemaJson: r.seo?.schemaJson || '',
                      });
                      setModalOpen(true);
                    }}
                  >
                    <Edit size={17} />
                  </button>
                  <button
                    type="button"
                    className="admin-action-btn admin-action-btn--danger"
                    title="Delete"
                    aria-label="Delete blog"
                    onClick={() => setConfirmId(r._id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ),
            },
          ]}
          rows={rows}
        />
      </div>

      <ConfirmDialog
        open={Boolean(confirmId)}
        message="Delete this blog article?"
        onCancel={() => setConfirmId(null)}
        onConfirm={async () => {
          await adminApi.deleteBlog(confirmId);
          setConfirmId(null);
          load();
        }}
      />
    </div>
  );
}
