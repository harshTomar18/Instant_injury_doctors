import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminApi } from '../../services/adminApi';

export default function SettingsAdminPage() {
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    adminApi.getSettings().then(setForm);
  }, []);

  if (!form) return <div className="admin-card">Loading settings...</div>;

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const updated = await adminApi.updateSettings({
        siteName: form.siteName,
        shortName: form.shortName,
        domain: form.domain,
        phoneDisplay: form.phoneDisplay,
        phoneHref: form.phoneHref,
        email: form.email,
        hours: form.hours,
        footerDescription: form.footerDescription,
        defaultSeo: form.defaultSeo,
      });
      setForm(updated);
      setMsg('Global site settings saved.');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Save failed');
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Global Site Settings</h1>
          <p>Configure site identity, domain URL, contact details, and default SEO metadata.</p>
        </div>
      </div>

      <div className="admin-card">
        {msg && <div style={{ marginBottom: 14, fontWeight: 600, color: 'var(--color-teal-700)' }}>{msg}</div>}
        <form onSubmit={handleSave} className="admin-form-grid">
          <div className="admin-field">
            <label className="admin-label">Site Name</label>
            <input className="admin-input" value={form.siteName || ''} onChange={(e) => setForm({ ...form, siteName: e.target.value })} required />
          </div>
          <div className="admin-field">
            <label className="admin-label">Production Domain URL</label>
            <input className="admin-input" value={form.domain || ''} onChange={(e) => setForm({ ...form, domain: e.target.value })} />
          </div>
          <div className="admin-field">
            <label className="admin-label">Phone Display</label>
            <input className="admin-input" value={form.phoneDisplay || ''} onChange={(e) => setForm({ ...form, phoneDisplay: e.target.value })} />
          </div>
          <div className="admin-field">
            <label className="admin-label">Contact Email</label>
            <input type="email" className="admin-input" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="admin-field admin-field--full">
            <label className="admin-label">Working Hours</label>
            <input className="admin-input" value={form.hours || ''} onChange={(e) => setForm({ ...form, hours: e.target.value })} />
          </div>
          <div className="admin-field admin-field--full">
            <label className="admin-label">Default SEO Title</label>
            <input
              className="admin-input"
              value={form.defaultSeo?.title || ''}
              onChange={(e) => setForm({ ...form, defaultSeo: { ...form.defaultSeo, title: e.target.value } })}
            />
          </div>
          <div className="admin-field admin-field--full">
            <label className="admin-label">Default SEO Description</label>
            <textarea
              rows={2}
              className="admin-textarea"
              value={form.defaultSeo?.description || ''}
              onChange={(e) => setForm({ ...form, defaultSeo: { ...form.defaultSeo, description: e.target.value } })}
            />
          </div>
          <div className="admin-field admin-field--full" style={{ alignItems: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-sm">
              <Save size={16} />
              <span>Save Settings</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
