import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import AdminTable from '../components/AdminTable';

export default function RedirectsAdminPage() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ sourceUrl: '', destinationUrl: '', type: 301 });
  const [err, setErr] = useState('');

  const load = () => adminApi.listRedirects().then((d) => setRows(d || []));
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await adminApi.createRedirect(form);
      setForm({ sourceUrl: '', destinationUrl: '', type: 301 });
      load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to add redirect');
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>301 / 302 Redirects</h1>
          <p>Manage internal URL redirects executed before static rendering and SEO injection.</p>
        </div>
      </div>

      <div className="admin-card" style={{ marginBottom: 18 }}>
        <form onSubmit={handleAdd} className="admin-form-grid">
          <div className="admin-field">
            <label className="admin-label">Source Path (e.g. /old-slug/)</label>
            <input className="admin-input" value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} required />
          </div>
          <div className="admin-field">
            <label className="admin-label">Destination Path (e.g. /providers/)</label>
            <input className="admin-input" value={form.destinationUrl} onChange={(e) => setForm({ ...form, destinationUrl: e.target.value })} required />
          </div>
          <div className="admin-field">
            <label className="admin-label">Type</label>
            <select className="admin-input" value={form.type} onChange={(e) => setForm({ ...form, type: Number(e.target.value) })}>
              <option value={301}>301 Permanent</option>
              <option value={302}>302 Temporary</option>
            </select>
          </div>
          <div className="admin-field" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-sm">
              <Plus size={16} />
              <span>Add Redirect</span>
            </button>
          </div>
        </form>
        {err && <div style={{ color: '#dc2626', fontSize: 13.5, marginTop: 10 }}>{err}</div>}
      </div>

      <div className="admin-card">
        <AdminTable
          columns={[
            { key: 'sourceUrl', label: 'Source' },
            { key: 'destinationUrl', label: 'Destination' },
            { key: 'type', label: 'Code' },
            {
              key: 'actions',
              label: 'Actions',
              render: (r) => (
                <button
                  type="button"
                  className="admin-action-btn admin-action-btn--danger"
                  title="Delete"
                  aria-label="Delete redirect"
                  onClick={() => adminApi.deleteRedirect(r._id).then(load)}
                >
                  <Trash2 size={17} />
                </button>
              ),
            },
          ]}
          rows={rows}
        />
      </div>
    </div>
  );
}
