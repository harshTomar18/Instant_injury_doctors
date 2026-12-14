import { useCallback, useEffect, useState } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import AdminModal from '../components/AdminModal';
import AdminTable from '../components/AdminTable';
import ConfirmDialog from '../components/ConfirmDialog';

export default function MasterDataAdminPage() {
  const [rows, setRows] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ type: 'specialty', name: '', description: '', displayOrder: 0, isActive: true });
  const [confirmId, setConfirmId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const load = useCallback(async () => {
    const items = await adminApi.listMaster({ type: typeFilter });
    setRows(items || []);
  }, [typeFilter]);

  useEffect(() => {
    let active = true;
    adminApi.listMaster({ type: typeFilter }).then((items) => {
      if (active) setRows(items || []);
    });
    return () => {
      active = false;
    };
  }, [typeFilter]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (editing) await adminApi.updateMaster(editing._id, form);
    else await adminApi.createMaster(form);
    setModalOpen(false);
    load();
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Master Data</h1>
          <p>Manage specialties, locations, cities, insurances, and case types used in public filters.</p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => { setEditing(null); setForm({ type: 'specialty', name: '', description: '', displayOrder: 0, isActive: true }); setModalOpen(true); }}>
          <Plus size={16} />
          <span>Add Record</span>
        </button>
      </div>

      {errorMsg && (
        <div className="admin-card" style={{ marginBottom: 14, background: '#fee2e2', color: '#991b1b' }}>
          {errorMsg}
        </div>
      )}

      <div className="admin-card">
        <div className="admin-toolbar">
          <select className="admin-input" style={{ width: 'auto' }} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="all">All Types</option>
            <option value="specialty">Specialty</option>
            <option value="location">Location</option>
            <option value="city">City</option>
            <option value="insurance">Insurance</option>
            <option value="case_type">Case Type</option>
          </select>
        </div>

        <AdminTable
          columns={[
            { key: 'type', label: 'Type' },
            { key: 'name', label: 'Name' },
            { key: 'slug', label: 'Slug' },
            {
              key: 'isActive',
              label: 'Status',
              render: (r) => <span className={`admin-badge ${r.isActive ? 'admin-badge--success' : 'admin-badge--danger'}`}>{r.isActive ? 'Active' : 'Archived'}</span>,
            },
            {
              key: 'actions',
              label: 'Actions',
              render: (r) => (
                <div className="admin-table__actions">
                  <button type="button" className="admin-action-btn" title="Edit" aria-label="Edit master record" onClick={() => { setEditing(r); setForm(r); setModalOpen(true); }}>
                    <Edit size={17} />
                  </button>
                  <button type="button" className="admin-action-btn admin-action-btn--danger" title="Delete" aria-label="Delete master record" onClick={() => setConfirmId(r._id)}>
                    <Trash2 size={17} />
                  </button>
                </div>
              ),
            },
          ]}
          rows={rows}
        />
      </div>

      <AdminModal open={modalOpen} title={editing ? 'Edit Master Record' : 'Add Master Record'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="admin-form-grid">
          <div className="admin-field">
            <label className="admin-label">Type</label>
            <select className="admin-input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="specialty">Specialty</option>
              <option value="location">Location</option>
              <option value="city">City</option>
              <option value="insurance">Insurance</option>
              <option value="case_type">Case Type</option>
            </select>
          </div>
          <div className="admin-field">
            <label className="admin-label">Name</label>
            <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="admin-field admin-field--full">
            <label className="admin-label">Description</label>
            <textarea rows={2} className="admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="admin-field admin-field--full" style={{ alignItems: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-sm">Save Record</button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(confirmId)}
        message="Delete this master record?"
        onCancel={() => setConfirmId(null)}
        onConfirm={async () => {
          setErrorMsg('');
          try {
            await adminApi.deleteMaster(confirmId);
            load();
          } catch (err) {
            setErrorMsg(err.response?.data?.message || 'Cannot delete referenced record');
          } finally {
            setConfirmId(null);
          }
        }}
      />
    </div>
  );
}
