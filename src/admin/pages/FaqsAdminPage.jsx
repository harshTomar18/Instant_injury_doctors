import { useCallback, useEffect, useState } from 'react';
import { Download, Edit, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import AdminModal from '../components/AdminModal';
import AdminTable from '../components/AdminTable';
import ConfirmDialog from '../components/ConfirmDialog';
import SearchFilter from '../components/SearchFilter';

const EMPTY = { question: '', answer: '', category: 'General', location: 'All', displayOrder: 0, isActive: true, schemaEligible: true };

export default function FaqsAdminPage() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [confirmId, setConfirmId] = useState(null);

  const load = useCallback(async () => {
    const items = await adminApi.listFaqs({ search });
    setRows(items || []);
  }, [search]);

  useEffect(() => {
    let active = true;
    adminApi.listFaqs({ search }).then((items) => {
      if (active) setRows(items || []);
    });
    return () => {
      active = false;
    };
  }, [search]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (editing) await adminApi.updateFaq(editing._id, form);
    else await adminApi.createFaq(form);
    setModalOpen(false);
    load();
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>FAQs</h1>
          <p>Manage structured FAQ entries and schema eligibility.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <a href="/api/admin/faqs/export" className="btn btn-outline-teal btn-sm">
            <Download size={16} />
            <span>Export CSV</span>
          </a>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); setModalOpen(true); }}>
            <Plus size={16} />
            <span>Add FAQ</span>
          </button>
        </div>
      </div>

      <div className="admin-card">
        <SearchFilter search={search} onSearch={setSearch} placeholder="Search questions or answers..." />
        <AdminTable
          columns={[
            { key: 'question', label: 'Question' },
            { key: 'category', label: 'Category' },
            { key: 'displayOrder', label: 'Order' },
            {
              key: 'actions',
              label: 'Actions',
              render: (r) => (
                <div className="admin-table__actions">
                  <button type="button" className="admin-action-btn" title="Edit" aria-label="Edit FAQ" onClick={() => { setEditing(r); setForm(r); setModalOpen(true); }}>
                    <Edit size={17} />
                  </button>
                  <button type="button" className="admin-action-btn admin-action-btn--danger" title="Delete" aria-label="Delete FAQ" onClick={() => setConfirmId(r._id)}>
                    <Trash2 size={17} />
                  </button>
                </div>
              ),
            },
          ]}
          rows={rows}
        />
      </div>

      <AdminModal open={modalOpen} title={editing ? 'Edit FAQ' : 'Add FAQ'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="admin-form-grid">
          <div className="admin-field admin-field--full">
            <label className="admin-label">Question</label>
            <input className="admin-input" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} required />
          </div>
          <div className="admin-field admin-field--full">
            <label className="admin-label">Answer</label>
            <textarea rows={4} className="admin-textarea" value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} required />
          </div>
          <div className="admin-field">
            <label className="admin-label">Category</label>
            <input className="admin-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </div>
          <div className="admin-field">
            <label className="admin-label">Display Order</label>
            <input type="number" className="admin-input" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} />
          </div>
          <div className="admin-field admin-field--full" style={{ alignItems: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-sm">Save FAQ</button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(confirmId)}
        message="Delete this FAQ?"
        onCancel={() => setConfirmId(null)}
        onConfirm={async () => {
          await adminApi.deleteFaq(confirmId);
          setConfirmId(null);
          load();
        }}
      />
    </div>
  );
}
