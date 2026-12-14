import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Download, Edit, Plus, Star, Trash2, Upload } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import AdminTable from '../components/AdminTable';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';
import SearchFilter from '../components/SearchFilter';

const EMPTY_FORM = {
  name: '',
  specialty: 'Pain Management',
  borough: 'Manhattan',
  phone: '',
  rating: 4.8,
  reviews: 0,
  badges: "Same-Day, Accepting New Patients, No-Fault, Workers' Comp",
  image: '/assets/providers/dummyimg.jpg',
  featured: false,
  verified: true,
  isActive: true,
};

export default function ProvidersAdminPage() {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [confirmId, setConfirmId] = useState(null);
  const [importReport, setImportReport] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const res = await adminApi.listProviders({ page, limit: 20, search });
    setRows(res.data || []);
    setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
  }, [page, search]);

  useEffect(() => {
    let active = true;
    adminApi.listProviders({ page, limit: 20, search }).then((res) => {
      if (!active) return;
      setRows(res.data || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    });
    return () => {
      active = false;
    };
  }, [page, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      ...row,
      phone: row.phone || '',
      badges: (row.badges || []).map((b) => b.replace(/&#039;/g, "'")).join(', '),
    });
    setEditorOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const media = await adminApi.uploadMedia(file, form.name || 'Provider photo');
      setForm((prev) => ({ ...prev, image: media.url }));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      badges: String(form.badges || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    if (editing) {
      await adminApi.updateProvider(editing._id, payload);
    } else {
      await adminApi.createProvider(payload);
    }
    setEditorOpen(false);
    load();
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const report = await adminApi.importProvidersCsv(file);
    setImportReport(report);
    e.target.value = '';
    load();
  };

  if (editorOpen) {
    return (
      <div>
        <div className="admin-page-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setEditorOpen(false)}>
              <ArrowLeft size={16} />
              <span>Back to Providers</span>
            </button>
            <div>
              <h1>{editing ? `Edit: ${editing.name}` : 'Add Provider'}</h1>
              <p>Update specialist details, photo, ratings, and insurance badges.</p>
            </div>
          </div>
        </div>

        <div className="admin-card">
          <form onSubmit={handleSave} className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-label">Name</label>
              <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="admin-field">
              <label className="admin-label">Specialty</label>
              <input className="admin-input" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} required />
            </div>
            <div className="admin-field">
              <label className="admin-label">Borough / City</label>
              <input className="admin-input" value={form.borough} onChange={(e) => setForm({ ...form, borough: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">Phone Number</label>
              <input
                type="tel"
                className="admin-input"
                placeholder="e.g., (212) 555-0199"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">Photo (Upload or URL)</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="admin-input" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
                <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={15} />
                  <span>{uploading ? '...' : 'Upload'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleImageUpload} hidden />
                </label>
              </div>
              {form.image && (
                <img src={form.image} alt="Provider preview" style={{ width: 76, height: 76, objectFit: 'cover', borderRadius: 10, marginTop: 8, border: '1px solid var(--color-border)' }} />
              )}
            </div>
            <div className="admin-field">
              <label className="admin-label">Rating</label>
              <input type="number" step="0.1" min="0" max="5" className="admin-input" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">Reviews Count</label>
              <input type="number" min="0" className="admin-input" value={form.reviews} onChange={(e) => setForm({ ...form, reviews: e.target.value })} />
            </div>
            <div className="admin-field admin-field--full">
              <label className="admin-label">Badges (comma-separated)</label>
              <input className="admin-input" value={form.badges} onChange={(e) => setForm({ ...form, badges: e.target.value })} />
            </div>
            <div className="admin-field admin-field--full" style={{ flexDirection: 'row', gap: 18 }}>
              <label><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
              <label><input type="checkbox" checked={form.verified} onChange={(e) => setForm({ ...form, verified: e.target.checked })} /> Verified</label>
              <label><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
            </div>
            <div className="admin-field admin-field--full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setEditorOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm">Save Provider</button>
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
          <h1>Providers</h1>
          <p>Manage directory specialists, featured status, and bulk CSV import/export.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <label className="btn btn-outline-teal btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={16} />
            <span>Import CSV</span>
            <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} hidden />
          </label>
          <a href="/api/admin/providers/export" className="btn btn-outline-teal btn-sm">
            <Download size={16} />
            <span>Export CSV</span>
          </a>
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={16} />
            <span>Add Provider</span>
          </button>
        </div>
      </div>

      {importReport && (
        <div className="admin-card" style={{ marginBottom: 16, background: '#f0fdf4' }}>
          <strong>CSV Import Result:</strong> Created {importReport.created}, Updated {importReport.updated}, Skipped {importReport.skipped}.
          {importReport.errors?.length > 0 && (
            <div style={{ fontSize: 13, marginTop: 6 }}>
              Errors: {importReport.errors.map((er) => `Row ${er.row}: ${er.message}`).join(' | ')}
            </div>
          )}
        </div>
      )}

      <div className="admin-card">
        <SearchFilter
          search={search}
          onSearch={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search provider, specialty, or borough..."
        />

        <AdminTable
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'specialty', label: 'Specialty' },
            { key: 'borough', label: 'Location' },
            { key: 'phone', label: 'Phone', render: (r) => r.phone || '—' },
            { key: 'rating', label: 'Rating', render: (r) => `${r.rating} (${r.reviews})` },
            {
              key: 'status',
              label: 'Status',
              render: (r) => (
                <span className={`admin-badge ${r.isActive ? 'admin-badge--success' : 'admin-badge--danger'}`}>
                  {r.isActive ? 'Active' : 'Inactive'}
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
                    title={r.featured ? 'Unfeature' : 'Feature'}
                    aria-label="Toggle featured"
                    onClick={() => adminApi.toggleProvider(r._id, 'featured').then(load)}
                  >
                    <Star size={17} fill={r.featured ? '#f59e0b' : 'none'} />
                  </button>
                  <button
                    type="button"
                    className="admin-action-btn"
                    title="Edit"
                    aria-label="Edit provider"
                    onClick={() => openEdit(r)}
                  >
                    <Edit size={17} />
                  </button>
                  <button
                    type="button"
                    className="admin-action-btn admin-action-btn--danger"
                    title="Delete"
                    aria-label="Delete provider"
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

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={setPage}
        />
      </div>

      <ConfirmDialog
        open={Boolean(confirmId)}
        message="Are you sure you want to delete this provider?"
        onCancel={() => setConfirmId(null)}
        onConfirm={async () => {
          await adminApi.deleteProvider(confirmId);
          setConfirmId(null);
          load();
        }}
      />
    </div>
  );
}
