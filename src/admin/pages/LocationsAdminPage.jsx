import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Code2, Edit, Plus, Trash2, Upload } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { useSite } from '../../context/siteHook';
import { generatePageSeoAndSchema } from '../utils/seoGenerator';
import AdminTable from '../components/AdminTable';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';
import RichTextEditor from '../components/RichTextEditor';
import SearchFilter from '../components/SearchFilter';

const EMPTY = {
  name: '',
  slug: '',
  group: 'No-Fault / Auto',
  location: '',
  status: 'published',
  heroBadge: '',
  heroH1: '',
  heroLead: '',
  heroImage: '/assets/specialties/pain-management-1024x683.png',
  aboutTitlePrefix: '',
  aboutTitleAccent: '',
  aboutHtml: '',
  trustItemsText: "Workers' Compensation Accepted\nNo-Fault Insurance Accepted\nSame-Day Appointments\nBoard-Certified Specialists",
  conditions: [],
  steps: [],
  faqs: [],
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  seoCanonical: '',
  seoNoIndex: false,
  seoSchemaJson: '',
};

const TABS = [
  { id: 'hero', label: '1. Hero & Image' },
  { id: 'about', label: '2. About (Rich Text)' },
  { id: 'conditions', label: '3. Conditions & Steps' },
  { id: 'faqs', label: '4. FAQs' },
  { id: 'seo', label: '5. SEO & Status' },
];

export default function LocationsAdminPage() {
  const { settings } = useSite();
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('hero');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [confirmId, setConfirmId] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const res = await adminApi.listLocations({ page, limit: 25, search });
    setRows(res.data || []);
    setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
  }, [page, search]);

  useEffect(() => {
    let active = true;
    adminApi.listLocations({ page, limit: 25, search }).then((res) => {
      if (!active) return;
      setRows(res.data || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    });
    return () => {
      active = false;
    };
  }, [page, search]);

  const openEdit = (r) => {
    setEditing(r);
    setActiveTab('hero');
    const initialAboutHtml =
      r.about?.aboutHtml ||
      (r.about?.paragraphs?.length
        ? r.about.paragraphs.map((p) => `<p>${p}</p>`).join('')
        : (r.blocks || [])
            .filter((b) => b.tag !== 'h1')
            .slice(0, 6)
            .map((b) => `<p>${b.text}</p>`)
            .join(''));

    setForm({
      name: r.name || '',
      slug: r.slug || '',
      group: r.group || 'Injury Care',
      location: r.location || '',
      status: r.status || 'published',
      heroBadge: r.hero?.badge || r.group || '',
      heroH1: r.hero?.h1 || r.name || '',
      heroLead: r.hero?.lead || r.seo?.description || '',
      heroImage: r.hero?.image || '/assets/specialties/pain-management-1024x683.png',
      aboutTitlePrefix: r.about?.titlePrefix || r.name || '',
      aboutTitleAccent: r.about?.titleAccent || '',
      aboutHtml: initialAboutHtml,
      trustItemsText: (r.trustItems?.length ? r.trustItems : EMPTY.trustItemsText.split('\n')).join('\n'),
      conditions: r.conditions || [],
      steps: r.steps || [],
      faqs: r.faqs || [],
      seoTitle: r.seo?.title || '',
      seoDescription: r.seo?.description || '',
      seoKeywords: r.seo?.keywords || '',
      seoCanonical: r.seo?.canonical || '',
      seoNoIndex: Boolean(r.seo?.noIndex),
      seoSchemaJson: r.seo?.schemaJson || '',
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const media = await adminApi.uploadMedia(file, form.name || 'Location image');
      setForm((prev) => ({ ...prev, heroImage: media.url }));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      slug: form.slug || undefined,
      group: form.group,
      location: form.location,
      status: form.status,
      hero: {
        badge: form.heroBadge,
        h1: form.heroH1 || form.name,
        lead: form.heroLead,
        image: form.heroImage,
      },
      about: {
        titlePrefix: form.aboutTitlePrefix,
        titleAccent: form.aboutTitleAccent,
        aboutHtml: form.aboutHtml,
      },
      trustItems: form.trustItemsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      conditions: form.conditions.filter((c) => c.title?.trim()),
      steps: form.steps.filter((s) => s.title?.trim()),
      faqs: form.faqs.filter((f) => f.q?.trim()),
      seo: {
        title: form.seoTitle || form.name,
        description: form.seoDescription || form.heroLead,
        keywords: form.seoKeywords,
        canonical: form.seoCanonical,
        noIndex: form.seoNoIndex,
        schemaJson: form.seoSchemaJson,
        ogImage: form.heroImage,
      },
    };
    if (editing) await adminApi.updateLocation(editing._id, payload);
    else await adminApi.createLocation(payload);
    window.dispatchEvent(new Event('cms-nav-updated'));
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
              <span>Back to Locations</span>
            </button>
            <div>
              <h1>{editing ? `Edit: ${editing.name}` : 'Add Location Page'}</h1>
              <p>{editing ? `/${editing.slug}/` : 'Create a new location or specialty landing page.'}</p>
            </div>
          </div>
        </div>

        <div className="admin-card">
          <div className="filter-tabs" style={{ marginBottom: 18 }}>
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`filter-tab${activeTab === t.id ? ' is-active' : ''}`}
                style={{ padding: '7px 14px', fontSize: 13 }}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSave} className="admin-form-grid">
            {activeTab === 'hero' && (
              <>
                <div className="admin-field">
                  <label className="admin-label">Page Name</label>
                  <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Hero Badge</label>
                  <input className="admin-input" value={form.heroBadge} onChange={(e) => setForm({ ...form, heroBadge: e.target.value })} />
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">Hero Headline (H1)</label>
                  <input className="admin-input" value={form.heroH1} onChange={(e) => setForm({ ...form, heroH1: e.target.value })} />
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">Hero Intro Paragraph</label>
                  <textarea rows={3} className="admin-textarea" value={form.heroLead} onChange={(e) => setForm({ ...form, heroLead: e.target.value })} />
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">Hero Image (Upload or URL)</label>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                    <input className="admin-input" style={{ flex: 1 }} value={form.heroImage} onChange={(e) => setForm({ ...form, heroImage: e.target.value })} />
                    <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={15} />
                      <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                      <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleImageUpload} hidden />
                    </label>
                  </div>
                  {form.heroImage && (
                    <img src={form.heroImage} alt="Hero preview" style={{ width: 140, height: 140, objectFit: 'cover', borderRadius: 10, marginTop: 10, border: '1px solid var(--color-border)' }} />
                  )}
                </div>
              </>
            )}

            {activeTab === 'about' && (
              <>
                <div className="admin-field">
                  <label className="admin-label">About Heading (Navy)</label>
                  <input className="admin-input" value={form.aboutTitlePrefix} onChange={(e) => setForm({ ...form, aboutTitlePrefix: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">About Heading Accent (Teal)</label>
                  <input className="admin-input" value={form.aboutTitleAccent} onChange={(e) => setForm({ ...form, aboutTitleAccent: e.target.value })} />
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">About Content (Rich Text &amp; Internal Linking)</label>
                  <RichTextEditor value={form.aboutHtml} onChange={(html) => setForm((prev) => ({ ...prev, aboutHtml: html }))} />
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">Trust Strip Items (one per line)</label>
                  <textarea rows={3} className="admin-textarea" value={form.trustItemsText} onChange={(e) => setForm({ ...form, trustItemsText: e.target.value })} />
                </div>
              </>
            )}

            {activeTab === 'conditions' && (
              <>
                <div className="admin-field admin-field--full">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <label className="admin-label">Conditions We Treat ({form.conditions.length})</label>
                    <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setForm({ ...form, conditions: [...form.conditions, { title: '', description: '', image: '' }] })}>
                      + Add Condition
                    </button>
                  </div>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {form.conditions.map((c, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, padding: 12, border: '1px solid var(--color-border-light)', borderRadius: 10, background: '#f8fafc', alignItems: 'start' }}>
                        <input className="admin-input" placeholder="Condition Title" value={c.title} onChange={(e) => {
                          const next = [...form.conditions];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setForm({ ...form, conditions: next });
                        }} />
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <input className="admin-input" placeholder="Icon / Image URL (optional)" value={c.image || ''} onChange={(e) => {
                            const next = [...form.conditions];
                            next[idx] = { ...next[idx], image: e.target.value };
                            setForm({ ...form, conditions: next });
                          }} />
                          <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer', flexShrink: 0 }} title="Upload icon/image">
                            <Upload size={14} />
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              hidden
                              onChange={(e) => uploadImage(e.target.files?.[0], `loc-cond-${idx}`, (url) => {
                                const next = [...form.conditions];
                                next[idx] = { ...next[idx], image: url };
                                setForm((p) => ({ ...p, conditions: next }));
                              })}
                            />
                          </label>
                        </div>
                        <button type="button" className="admin-action-btn admin-action-btn--danger" onClick={() => setForm({ ...form, conditions: form.conditions.filter((_, i) => i !== idx) })}>
                          <Trash2 size={15} />
                        </button>
                        <textarea rows={2} className="admin-textarea" style={{ gridColumn: '1 / -1' }} placeholder="Description" value={c.description} onChange={(e) => {
                          const next = [...form.conditions];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setForm({ ...form, conditions: next });
                        }} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="admin-field admin-field--full" style={{ marginTop: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <label className="admin-label">How It Works Steps ({form.steps.length})</label>
                    <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setForm({ ...form, steps: [...form.steps, { title: '', description: '' }] })}>
                      + Add Step
                    </button>
                  </div>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {form.steps.map((s, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 10, padding: 12, border: '1px solid var(--color-border-light)', borderRadius: 10, background: '#f8fafc', alignItems: 'start' }}>
                        <input className="admin-input" placeholder={`Step ${idx + 1} Title`} value={s.title} onChange={(e) => {
                          const next = [...form.steps];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setForm({ ...form, steps: next });
                        }} />
                        <textarea rows={2} className="admin-textarea" placeholder="Step Description" value={s.description} onChange={(e) => {
                          const next = [...form.steps];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setForm({ ...form, steps: next });
                        }} />
                        <button type="button" className="admin-action-btn admin-action-btn--danger" onClick={() => setForm({ ...form, steps: form.steps.filter((_, i) => i !== idx) })}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'faqs' && (
              <div className="admin-field admin-field--full">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label className="admin-label">Page FAQs ({form.faqs.length})</label>
                  <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setForm({ ...form, faqs: [...form.faqs, { q: '', a: '' }] })}>
                    + Add FAQ
                  </button>
                </div>
                <div style={{ display: 'grid', gap: 14 }}>
                  {form.faqs.map((f, idx) => (
                    <div key={idx} style={{ display: 'grid', gap: 10, padding: 14, border: '1px solid var(--color-border)', borderRadius: 10, background: '#f8fafc' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--color-teal-700)' }}>FAQ #{idx + 1}</span>
                        <button type="button" className="admin-action-btn admin-action-btn--danger" title="Remove FAQ" onClick={() => setForm({ ...form, faqs: form.faqs.filter((_, i) => i !== idx) })}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <input className="admin-input" placeholder="Question" value={f.q} onChange={(e) => {
                        const next = [...form.faqs];
                        next[idx] = { ...next[idx], q: e.target.value };
                        setForm({ ...form, faqs: next });
                      }} />
                      <textarea rows={4} className="admin-textarea" style={{ minHeight: 96 }} placeholder="Answer" value={f.a} onChange={(e) => {
                        const next = [...form.faqs];
                        next[idx] = { ...next[idx], a: e.target.value };
                        setForm({ ...form, faqs: next });
                      }} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'seo' && (
              <>
                <div className="admin-field admin-field--full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-outline-teal btn-sm"
                    onClick={async () => {
                      const payload = {
                        type: 'location',
                        slug: form.slug || form.name,
                        title: form.seoTitle || form.name,
                        description: form.seoDescription || form.heroLead,
                        group: form.group,
                        location: form.location,
                        image: form.heroImage,
                        faqs: form.faqs,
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
                <div className="admin-field">
                  <label className="admin-label">Slug</label>
                  <input className="admin-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Group</label>
                  <input className="admin-input" value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Location</label>
                  <input className="admin-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Status</label>
                  <select className="admin-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="admin-field">
                  <label className="admin-label">SEO Title</label>
                  <input className="admin-input" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Canonical URL (optional override)</label>
                  <input className="admin-input" value={form.seoCanonical} onChange={(e) => setForm({ ...form, seoCanonical: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Meta Keywords (comma-separated)</label>
                  <input className="admin-input" value={form.seoKeywords} onChange={(e) => setForm({ ...form, seoKeywords: e.target.value })} />
                </div>
                <div className="admin-field" style={{ justifyContent: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 }}>
                    <input type="checkbox" checked={form.seoNoIndex} onChange={(e) => setForm({ ...form, seoNoIndex: e.target.checked })} />
                    <span>NoIndex (hide from search engines)</span>
                  </label>
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">SEO Meta Description</label>
                  <textarea rows={2} className="admin-textarea" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">Schema JSON-LD</label>
                  <textarea rows={10} className="admin-textarea" style={{ fontFamily: 'monospace', fontSize: 13, minHeight: 220, resize: 'vertical' }} value={form.seoSchemaJson} onChange={(e) => setForm({ ...form, seoSchemaJson: e.target.value })} />
                </div>
              </>
            )}

            <div className="admin-field admin-field--full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
              <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm">Save Location Page</button>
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
          <h1>Location &amp; Specialty Pages</h1>
          <p>Edit hero image, rich-text content, internal links, conditions, steps, FAQs, and SEO.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            setEditing(null);
            setActiveTab('hero');
            setForm(EMPTY);
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          <span>Add Page</span>
        </button>
      </div>

      <div className="admin-card">
        <SearchFilter search={search} onSearch={(v) => { setSearch(v); setPage(1); }} placeholder="Search slug, name, or group..." />
        <AdminTable
          columns={[
            { key: 'name', label: 'Page Name' },
            { key: 'slug', label: 'Slug', render: (r) => `/${r.slug}/` },
            { key: 'group', label: 'Group' },
            {
              key: 'status',
              label: 'Status',
              render: (r) => <span className={`admin-badge ${r.status === 'published' ? 'admin-badge--success' : 'admin-badge--warn'}`}>{r.status}</span>,
            },
            {
              key: 'actions',
              label: 'Actions',
              render: (r) => (
                <div className="admin-table__actions">
                  <button type="button" className="admin-action-btn" title="Edit" aria-label="Edit location page" onClick={() => openEdit(r)}>
                    <Edit size={17} />
                  </button>
                  <button type="button" className="admin-action-btn admin-action-btn--danger" title="Delete" aria-label="Delete location page" onClick={() => setConfirmId(r._id)}>
                    <Trash2 size={17} />
                  </button>
                </div>
              ),
            },
          ]}
          rows={rows}
        />
        <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={setPage} />
      </div>

      <ConfirmDialog
        open={Boolean(confirmId)}
        message="Delete this location page?"
        onCancel={() => setConfirmId(null)}
        onConfirm={async () => {
          await adminApi.deleteLocation(confirmId);
          setConfirmId(null);
          load();
        }}
      />
    </div>
  );
}
