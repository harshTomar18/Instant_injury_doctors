import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Code2, Edit, ExternalLink, Plus, Save, Trash2, Upload } from 'lucide-react';
import { SPECIALTY_PAGES } from '../../data/specialtyPages';
import { useSite } from '../../context/siteHook';
import { adminApi } from '../../services/adminApi';
import { generatePageSeoAndSchema } from '../utils/seoGenerator';
import AdminTable from '../components/AdminTable';
import ConfirmDialog from '../components/ConfirmDialog';
import SearchFilter from '../components/SearchFilter';

const TABS = [
  { id: 'hero', label: '1. Hero & Trust' },
  { id: 'about', label: '2. About & Media' },
  { id: 'conditions', label: '3. Conditions & Steps' },
  { id: 'faqs', label: '4. FAQs' },
  { id: 'seo', label: '5. SEO & Status' },
];

function buildEmptySpecialty() {
  return {
    slug: '',
    title: '',
    isPublished: true,
    badge: 'Specialty Care',
    heroTitlePrefix: '',
    heroTitleAccent: '',
    heroTitleSuffix: '',
    heroLead: '',
    heroBgImage: '/assets/hero/ljablcjsfd-ca.webp',
    trustItemsText:
      "Same-Day Appointments\nBoard-Certified Specialists\nWorkers' Comp & No-Fault\n30+ Tri-State Locations",
    aboutBadge: 'About This Specialty',
    aboutTitlePrefix: '',
    aboutTitleAccent: '',
    aboutParagraphsText: '',
    aboutImage: '/assets/specialties/pain-management-1024x683.png',
    aboutImageTag: 'Specialty Care',
    aboutCalloutTitle: 'Same-Day Appointments',
    aboutCalloutSub: "Workers' Comp & No-Fault",
    conditionsTitlePrefix: 'Conditions We',
    conditionsTitleAccent: 'Treat',
    conditions: [],
    stepsTitlePrefix: 'Your Path to',
    stepsTitleAccent: 'Recovery',
    steps: [],
    stats: [
      { value: '30+', label: 'Locations' },
      { value: '98%', label: 'Satisfaction' },
      { value: '24hr', label: 'Scheduling' },
    ],
    faqs: [],
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    seoCanonical: '',
    seoOgImage: '',
    seoNoIndex: false,
    seoSchemaJson: '',
  };
}

function fromSpecialtySource(sp, dbDoc) {
  const s = dbDoc?.sections || {};
  const seo = dbDoc?.seo || {};
  const base = sp || {};
  const trustList = s.trustItems?.length ? s.trustItems : base.trustItems || [];
  const paraList = s.aboutParagraphs?.length ? s.aboutParagraphs : base.aboutParagraphs || [];
  return {
    slug: dbDoc?.slug || base.slug || '',
    title: dbDoc?.title || base.title || '',
    isPublished: dbDoc ? dbDoc.isPublished !== false : true,
    badge: s.badge || base.badge || 'Specialty Care',
    heroTitlePrefix: s.heroTitlePrefix ?? base.heroTitlePrefix ?? '',
    heroTitleAccent: s.heroTitleAccent ?? base.heroTitleAccent ?? '',
    heroTitleSuffix: s.heroTitleSuffix ?? base.heroTitleSuffix ?? '',
    heroLead: s.heroLead || base.heroLead || '',
    heroBgImage: s.heroBgImage || base.heroBgImage || '/assets/hero/ljablcjsfd-ca.webp',
    trustItemsText: trustList.join('\n'),
    aboutBadge: s.aboutBadge || base.aboutBadge || 'About This Specialty',
    aboutTitlePrefix: s.aboutTitlePrefix ?? base.aboutTitlePrefix ?? '',
    aboutTitleAccent: s.aboutTitleAccent ?? base.aboutTitleAccent ?? '',
    aboutParagraphsText: paraList.join('\n\n'),
    aboutImage: s.aboutImage || base.aboutImage || '/assets/specialties/pain-management-1024x683.png',
    aboutImageTag: s.aboutImageTag ?? base.aboutImageTag ?? 'Specialty Care',
    aboutCalloutTitle: s.aboutCalloutTitle ?? base.aboutCalloutTitle ?? 'Same-Day Appointments',
    aboutCalloutSub: s.aboutCalloutSub ?? base.aboutCalloutSub ?? "Workers' Comp & No-Fault",
    conditionsTitlePrefix: s.conditionsTitlePrefix ?? base.conditionsTitlePrefix ?? 'Conditions We',
    conditionsTitleAccent: s.conditionsTitleAccent ?? base.conditionsTitleAccent ?? 'Treat',
    conditions: s.conditions?.length ? s.conditions : base.conditions || [],
    stepsTitlePrefix: s.stepsTitlePrefix ?? base.stepsTitlePrefix ?? 'Your Path to',
    stepsTitleAccent: s.stepsTitleAccent ?? base.stepsTitleAccent ?? 'Recovery',
    steps: s.steps?.length ? s.steps : base.steps || [],
    stats: s.stats?.length ? s.stats : base.stats || [],
    faqs: s.faqs?.length ? s.faqs : base.faqs || [],
    seoTitle: seo.title || base.title || '',
    seoDescription: seo.description || base.description || '',
    seoKeywords: seo.keywords || '',
    seoCanonical: seo.canonical || '',
    seoOgImage: seo.ogImage || '',
    seoNoIndex: Boolean(seo.noIndex),
    seoSchemaJson: seo.schemaJson || '',
    isSavedInDb: Boolean(dbDoc),
    updatedAt: dbDoc?.updatedAt || null,
  };
}

export default function SpecialtiesAdminPage() {
  const { settings } = useSite();
  const [dbPages, setDbPages] = useState([]);
  const [search, setSearch] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [activeTab, setActiveTab] = useState('hero');
  const [form, setForm] = useState(buildEmptySpecialty);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    try {
      const list = await adminApi.listPageContents();
      setDbPages(Array.isArray(list) ? list : []);
    } catch {
      setDbPages([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminApi
      .listPageContents()
      .then((list) => {
        if (active) setDbPages(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) setDbPages([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(() => {
    const dbBySlug = new Map(dbPages.map((p) => [p.slug, p]));
    const staticSlugs = new Set(SPECIALTY_PAGES.map((sp) => sp.slug));
    const merged = SPECIALTY_PAGES.map((sp) => fromSpecialtySource(sp, dbBySlug.get(sp.slug)));

    for (const pg of dbPages) {
      if (!staticSlugs.has(pg.slug) && pg.sections?.isSpecialty) {
        merged.push(fromSpecialtySource(null, pg));
      }
    }

    const q = search.trim().toLowerCase();
    if (!q) return merged;
    return merged.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.slug.toLowerCase().includes(q) ||
        r.heroTitlePrefix.toLowerCase().includes(q)
    );
  }, [dbPages, search]);

  const openCreate = () => {
    setIsCreating(true);
    setForm(buildEmptySpecialty());
    setActiveTab('hero');
    setMsg('');
    setEditorOpen(true);
  };

  const openEdit = (row) => {
    setIsCreating(false);
    setForm(row);
    setActiveTab('hero');
    setMsg('');
    setEditorOpen(true);
  };

  const uploadImage = async (file, key, onUrl) => {
    if (!file) return;
    const media = await adminApi.uploadMedia(file, key);
    onUrl(media.url);
  };

  const handleAutoSeo = async () => {
    const cleanSlug = (form.slug || form.title || '')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    const payload = {
      type: 'page',
      slug: cleanSlug,
      title: form.seoTitle || form.title || `${form.heroTitlePrefix} ${form.heroTitleAccent}`.trim(),
      description: form.seoDescription || form.heroLead,
      image: form.seoOgImage || form.aboutImage || form.heroBgImage,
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    const cleanSlug = (form.slug || form.title || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!cleanSlug) {
      setMsg('Slug or Title is required.');
      return;
    }

    const payload = {
      title: form.title || `${form.heroTitlePrefix} ${form.heroTitleAccent}`.trim() || cleanSlug,
      isPublished: form.isPublished,
      sections: {
        isSpecialty: true,
        badge: form.badge,
        heroTitlePrefix: form.heroTitlePrefix,
        heroTitleAccent: form.heroTitleAccent,
        heroTitleSuffix: form.heroTitleSuffix,
        heroLead: form.heroLead,
        heroBgImage: form.heroBgImage,
        trustItems: form.trustItemsText
          .split('\n')
          .map((t) => t.trim())
          .filter(Boolean),
        aboutBadge: form.aboutBadge,
        aboutTitlePrefix: form.aboutTitlePrefix,
        aboutTitleAccent: form.aboutTitleAccent,
        aboutParagraphs: form.aboutParagraphsText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
        aboutImage: form.aboutImage,
        aboutImageTag: form.aboutImageTag,
        aboutCalloutTitle: form.aboutCalloutTitle,
        aboutCalloutSub: form.aboutCalloutSub,
        conditionsTitlePrefix: form.conditionsTitlePrefix,
        conditionsTitleAccent: form.conditionsTitleAccent,
        conditions: form.conditions.filter((c) => c.title?.trim()),
        stepsTitlePrefix: form.stepsTitlePrefix,
        stepsTitleAccent: form.stepsTitleAccent,
        steps: form.steps.filter((s) => s.title?.trim()),
        stats: form.stats.filter((st) => st.value?.trim() || st.label?.trim()),
        faqs: form.faqs.filter((f) => f.q?.trim()),
      },
      seo: {
        title: form.seoTitle || form.title,
        description: form.seoDescription || form.heroLead,
        keywords: form.seoKeywords,
        canonical: form.seoCanonical,
        ogImage: form.seoOgImage || form.aboutImage,
        noIndex: form.seoNoIndex,
        schemaJson: form.seoSchemaJson,
      },
    };

    try {
      await adminApi.savePageContent(cleanSlug, payload);
      window.dispatchEvent(new Event('cms-nav-updated'));
      await load();
      setEditorOpen(false);
    } catch (err) {
      setMsg(err.response?.data?.message || err.message || 'Save failed');
    }
  };

  if (editorOpen) {
    return (
      <div>
        <div className="admin-page-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setEditorOpen(false)}>
              <ArrowLeft size={16} />
              <span>Back to Specialties</span>
            </button>
            <div>
              <h1>{isCreating ? 'Add Specialty Page' : `Edit: ${form.title || form.slug}`}</h1>
              <p>{form.slug ? `/${form.slug}/` : 'Create a new dynamic specialty landing page.'}</p>
            </div>
          </div>
          {form.slug && (
            <a href={`/${form.slug}/`} target="_blank" rel="noopener noreferrer" className="btn btn-outline-teal btn-sm">
              <span>View Live Page</span>
              <ExternalLink size={14} />
            </a>
          )}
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

          {msg && (
            <div style={{ marginBottom: 14, padding: '10px 14px', borderRadius: 8, background: '#fef2f2', color: '#991b1b', fontWeight: 600, fontSize: 13.5 }}>
              {msg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="admin-form-grid">
            {activeTab === 'hero' && (
              <>
                <div className="admin-field">
                  <label className="admin-label">Specialty Page Title *</label>
                  <input className="admin-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Pain Management Specialists" />
                </div>
                <div className="admin-field">
                  <label className="admin-label">URL Slug *</label>
                  <input
                    className="admin-input"
                    required
                    disabled={!isCreating}
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="e.g. pain-management-specialists"
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Hero Badge</label>
                  <input className="admin-input" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Hero Background Image</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="admin-input" value={form.heroBgImage} onChange={(e) => setForm({ ...form, heroBgImage: e.target.value })} />
                    <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={14} />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        hidden
                        onChange={(e) => uploadImage(e.target.files?.[0], 'sp-hero', (url) => setForm((p) => ({ ...p, heroBgImage: url })))}
                      />
                    </label>
                  </div>
                </div>
                <div className="admin-field">
                  <label className="admin-label">Hero Title Prefix</label>
                  <input className="admin-input" value={form.heroTitlePrefix} onChange={(e) => setForm({ ...form, heroTitlePrefix: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Hero Title Accent (Teal)</label>
                  <input className="admin-input" value={form.heroTitleAccent} onChange={(e) => setForm({ ...form, heroTitleAccent: e.target.value })} />
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">Hero Title Suffix</label>
                  <input className="admin-input" value={form.heroTitleSuffix} onChange={(e) => setForm({ ...form, heroTitleSuffix: e.target.value })} />
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">Hero Lead Description</label>
                  <textarea rows={3} className="admin-textarea" value={form.heroLead} onChange={(e) => setForm({ ...form, heroLead: e.target.value })} />
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">Trust Strip Items (1 per line)</label>
                  <textarea rows={4} className="admin-textarea" value={form.trustItemsText} onChange={(e) => setForm({ ...form, trustItemsText: e.target.value })} />
                </div>
              </>
            )}

            {activeTab === 'about' && (
              <>
                <div className="admin-field">
                  <label className="admin-label">About Eyebrow Badge</label>
                  <input className="admin-input" value={form.aboutBadge} onChange={(e) => setForm({ ...form, aboutBadge: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">About Image</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="admin-input" value={form.aboutImage} onChange={(e) => setForm({ ...form, aboutImage: e.target.value })} />
                    <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={14} />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        hidden
                        onChange={(e) => uploadImage(e.target.files?.[0], 'sp-about', (url) => setForm((p) => ({ ...p, aboutImage: url })))}
                      />
                    </label>
                  </div>
                </div>
                <div className="admin-field">
                  <label className="admin-label">About Title Prefix</label>
                  <input className="admin-input" value={form.aboutTitlePrefix} onChange={(e) => setForm({ ...form, aboutTitlePrefix: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">About Title Accent (Teal)</label>
                  <input className="admin-input" value={form.aboutTitleAccent} onChange={(e) => setForm({ ...form, aboutTitleAccent: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Image Tag</label>
                  <input className="admin-input" value={form.aboutImageTag} onChange={(e) => setForm({ ...form, aboutImageTag: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Callout Title</label>
                  <input className="admin-input" value={form.aboutCalloutTitle} onChange={(e) => setForm({ ...form, aboutCalloutTitle: e.target.value })} />
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">Callout Subtitle</label>
                  <input className="admin-input" value={form.aboutCalloutSub} onChange={(e) => setForm({ ...form, aboutCalloutSub: e.target.value })} />
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">About Paragraphs (separate paragraphs with a blank line)</label>
                  <textarea rows={7} className="admin-textarea" value={form.aboutParagraphsText} onChange={(e) => setForm({ ...form, aboutParagraphsText: e.target.value })} />
                </div>
              </>
            )}

            {activeTab === 'conditions' && (
              <>
                <div className="admin-field">
                  <label className="admin-label">Conditions Heading Prefix</label>
                  <input className="admin-input" value={form.conditionsTitlePrefix} onChange={(e) => setForm({ ...form, conditionsTitlePrefix: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Conditions Heading Accent</label>
                  <input className="admin-input" value={form.conditionsTitleAccent} onChange={(e) => setForm({ ...form, conditionsTitleAccent: e.target.value })} />
                </div>
                <div className="admin-field admin-field--full">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <label className="admin-label" style={{ marginBottom: 0 }}>Conditions We Treat ({form.conditions.length})</label>
                    <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setForm((p) => ({ ...p, conditions: [...p.conditions, { title: '', description: '', image: '' }] }))}>
                      + Add Condition
                    </button>
                  </div>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {form.conditions.map((c, idx) => (
                      <div key={idx} style={{ padding: 12, border: '1px solid var(--color-border-light)', borderRadius: 10, background: '#f8fafc', display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'center' }}>
                        <input
                          className="admin-input"
                          placeholder="Condition Title"
                          value={c.title}
                          onChange={(e) => {
                            const next = [...form.conditions];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setForm({ ...form, conditions: next });
                          }}
                        />
                        <div style={{ display: 'flex', gap: 6 }}>
                          <input
                            className="admin-input"
                            placeholder="Icon / Image URL (optional)"
                            value={c.image || ''}
                            onChange={(e) => {
                              const next = [...form.conditions];
                              next[idx] = { ...next[idx], image: e.target.value };
                              setForm({ ...form, conditions: next });
                            }}
                          />
                          <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer', flexShrink: 0 }} title="Upload icon/image">
                            <Upload size={14} />
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              hidden
                              onChange={(e) => uploadImage(e.target.files?.[0], `sp-cond-${idx}`, (url) => {
                                const next = [...form.conditions];
                                next[idx] = { ...next[idx], image: url };
                                setForm((p) => ({ ...p, conditions: next }));
                              })}
                            />
                          </label>
                        </div>
                        <button type="button" className="admin-icon-btn admin-icon-btn--danger" onClick={() => setForm((p) => ({ ...p, conditions: p.conditions.filter((_, i) => i !== idx) }))}>
                          <Trash2 size={15} />
                        </button>
                        <input
                          className="admin-input"
                          style={{ gridColumn: '1 / -1' }}
                          placeholder="Condition Description"
                          value={c.description}
                          onChange={(e) => {
                            const next = [...form.conditions];
                            next[idx] = { ...next[idx], description: e.target.value };
                            setForm({ ...form, conditions: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="admin-field">
                  <label className="admin-label">Steps Heading Prefix</label>
                  <input className="admin-input" value={form.stepsTitlePrefix} onChange={(e) => setForm({ ...form, stepsTitlePrefix: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Steps Heading Accent</label>
                  <input className="admin-input" value={form.stepsTitleAccent} onChange={(e) => setForm({ ...form, stepsTitleAccent: e.target.value })} />
                </div>
                <div className="admin-field admin-field--full">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <label className="admin-label" style={{ marginBottom: 0 }}>How It Works Steps ({form.steps.length})</label>
                    <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setForm((p) => ({ ...p, steps: [...p.steps, { title: '', description: '' }] }))}>
                      + Add Step
                    </button>
                  </div>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {form.steps.map((st, idx) => (
                      <div key={idx} style={{ padding: 12, border: '1px solid var(--color-border-light)', borderRadius: 10, background: '#f8fafc', display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 8, alignItems: 'center' }}>
                        <input
                          className="admin-input"
                          placeholder="Step Title"
                          value={st.title}
                          onChange={(e) => {
                            const next = [...form.steps];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setForm({ ...form, steps: next });
                          }}
                        />
                        <input
                          className="admin-input"
                          placeholder="Step Description"
                          value={st.description}
                          onChange={(e) => {
                            const next = [...form.steps];
                            next[idx] = { ...next[idx], description: e.target.value };
                            setForm({ ...form, steps: next });
                          }}
                        />
                        <button type="button" className="admin-icon-btn admin-icon-btn--danger" onClick={() => setForm((p) => ({ ...p, steps: p.steps.filter((_, i) => i !== idx) }))}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="admin-field admin-field--full">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <label className="admin-label" style={{ marginBottom: 0 }}>Stats Band ({form.stats.length})</label>
                    <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setForm((p) => ({ ...p, stats: [...p.stats, { value: '', label: '' }] }))}>
                      + Add Stat
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                    {form.stats.map((st, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: 6 }}>
                        <input
                          className="admin-input"
                          style={{ width: 95 }}
                          placeholder="Value"
                          value={st.value}
                          onChange={(e) => {
                            const next = [...form.stats];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setForm({ ...form, stats: next });
                          }}
                        />
                        <input
                          className="admin-input"
                          placeholder="Label"
                          value={st.label}
                          onChange={(e) => {
                            const next = [...form.stats];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setForm({ ...form, stats: next });
                          }}
                        />
                        <button type="button" className="admin-icon-btn admin-icon-btn--danger" onClick={() => setForm((p) => ({ ...p, stats: p.stats.filter((_, i) => i !== idx) }))}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'faqs' && (
              <div className="admin-field admin-field--full" style={{ gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="admin-label" style={{ marginBottom: 0 }}>Specialty FAQs ({form.faqs.length})</label>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setForm((p) => ({ ...p, faqs: [...p.faqs, { q: '', a: '' }] }))}>
                    <Plus size={15} />
                    <span>Add FAQ Item</span>
                  </button>
                </div>
                <div style={{ display: 'grid', gap: 12 }}>
                  {form.faqs.map((f, idx) => (
                    <div key={idx} className="cms-faq-card">
                      <div className="cms-faq-card__head">
                        <span className="cms-faq-badge">FAQ #{idx + 1}</span>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn--danger"
                          style={{ width: 'auto', padding: '4px 10px', gap: 5, fontSize: 12.5 }}
                          onClick={() => setForm((p) => ({ ...p, faqs: p.faqs.filter((_, i) => i !== idx) }))}
                        >
                          <Trash2 size={14} />
                          <span>Remove</span>
                        </button>
                      </div>
                      <input
                        className="admin-input"
                        placeholder="Question (Q)"
                        value={f.q}
                        onChange={(e) => {
                          const next = [...form.faqs];
                          next[idx] = { ...next[idx], q: e.target.value };
                          setForm({ ...form, faqs: next });
                        }}
                      />
                      <textarea
                        rows={3}
                        className="admin-textarea"
                        placeholder="Answer (A)"
                        value={f.a}
                        onChange={(e) => {
                          const next = [...form.faqs];
                          next[idx] = { ...next[idx], a: e.target.value };
                          setForm({ ...form, faqs: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'seo' && (
              <>
                <div className="admin-field admin-field--full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-outline-teal btn-sm" onClick={handleAutoSeo}>
                    <Code2 size={15} />
                    <span>Auto-Generate SEO &amp; Schema</span>
                  </button>
                </div>
                <div className="admin-field">
                  <label className="admin-label">Status</label>
                  <select className="admin-input" value={form.isPublished ? 'published' : 'draft'} onChange={(e) => setForm({ ...form, isPublished: e.target.value === 'published' })}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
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
                <div className="admin-field admin-field--full">
                  <label className="admin-label">SEO Meta Description</label>
                  <textarea rows={2} className="admin-textarea" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label className="admin-label">OG Image URL</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="admin-input" value={form.seoOgImage} onChange={(e) => setForm({ ...form, seoOgImage: e.target.value })} />
                    <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={14} />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        hidden
                        onChange={(e) => uploadImage(e.target.files?.[0], 'sp-og', (url) => setForm((p) => ({ ...p, seoOgImage: url })))}
                      />
                    </label>
                  </div>
                </div>
                <div className="admin-field" style={{ justifyContent: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 }}>
                    <input type="checkbox" checked={form.seoNoIndex} onChange={(e) => setForm({ ...form, seoNoIndex: e.target.checked })} />
                    <span>Exclude from Search Engines (noindex)</span>
                  </label>
                </div>
                <div className="admin-field admin-field--full">
                  <label className="admin-label">Schema JSON-LD</label>
                  <textarea rows={8} className="admin-textarea" style={{ fontFamily: 'monospace', fontSize: 13 }} value={form.seoSchemaJson} onChange={(e) => setForm({ ...form, seoSchemaJson: e.target.value })} />
                </div>
              </>
            )}

            <div className="admin-field admin-field--full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setEditorOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm">
                <Save size={15} />
                <span>Save Specialty Page</span>
              </button>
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
          <h1>Specialty Pages</h1>
          <p>Manage medical specialty detail pages, conditions, treatment steps, FAQs, and SEO.</p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
          <Plus size={16} />
          <span>Add Specialty</span>
        </button>
      </div>

      <div className="admin-card">
        <div className="admin-toolbar">
          <SearchFilter search={search} onSearchChange={setSearch} placeholder="Search specialty pages..." />
        </div>

        <AdminTable
          columns={[
            {
              key: 'title',
              label: 'Specialty Page',
              render: (r) => (
                <div>
                  <div style={{ fontWeight: 700 }}>{r.title || r.heroTitlePrefix}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>/{r.slug}/</div>
                </div>
              ),
            },
            {
              key: 'conditions',
              label: 'Conditions',
              render: (r) => <span>{r.conditions?.length || 0}</span>,
            },
            {
              key: 'faqs',
              label: 'FAQs',
              render: (r) => <span>{r.faqs?.length || 0}</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: (r) => (
                <span className={`admin-badge ${r.isPublished ? 'admin-badge--success' : 'admin-badge--warning'}`}>
                  {r.isPublished ? 'published' : 'draft'}
                </span>
              ),
            },
            {
              key: 'actions',
              label: 'Actions',
              render: (r) => (
                <div className="admin-actions">
                  <a
                    href={`/${r.slug}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-icon-btn"
                    title="View Live Page"
                  >
                    <ExternalLink size={15} />
                  </a>
                  <button type="button" className="admin-icon-btn" onClick={() => openEdit(r)} title="Edit">
                    <Edit size={15} />
                  </button>
                  {r.isSavedInDb && (
                    <button
                      type="button"
                      className="admin-icon-btn admin-icon-btn--danger"
                      onClick={() => setDeleteTarget(r)}
                      title="Delete custom override"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ),
            },
          ]}
          rows={rows}
        />
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Specialty Page"
        message={`Delete saved specialty data for "/${deleteTarget?.slug}/"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          await adminApi.deletePageContent(deleteTarget.slug);
          setDeleteTarget(null);
          load();
        }}
      />
    </div>
  );
}
