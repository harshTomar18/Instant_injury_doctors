import { useEffect, useState } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import AdminModal from '../components/AdminModal';
import AdminTable from '../components/AdminTable';
import ConfirmDialog from '../components/ConfirmDialog';

export default function CategoriesAdminPage() {
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', slug: '', description: '', isActive: true });
  const [confirmId, setConfirmId] = useState(null);

  const load = () => adminApi.listCategories().then((d) => setRows(d || []));
  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (editing) await adminApi.updateCategory(editing._id, form);
    else await adminApi.createCategory(form);
    setModalOpen(false);
    load();
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Categories</h1>
          <p>Organize blog posts by medical specialty or injury topic.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            setEditing(null);
            setForm({ name: '', slug: '', description: '', isActive: true });
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          <span>Add Category</span>
        </button>
      </div>

      <div className="admin-card">
        <AdminTable
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'slug', label: 'Slug' },
            {
              key: 'isActive',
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
                    title="Edit"
                    aria-label="Edit category"
                    onClick={() => {
                      setEditing(r);
                      setForm({ name: r.name, slug: r.slug, description: r.description || '', isActive: r.isActive });
                      setModalOpen(true);
                    }}
                  >
                    <Edit size={17} />
                  </button>
                  <button
                    type="button"
                    className="admin-action-btn admin-action-btn--danger"
                    title="Delete"
                    aria-label="Delete category"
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

      <AdminModal open={modalOpen} title={editing ? 'Edit Category' : 'Add Category'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="admin-form-grid">
          <div className="admin-field">
            <label className="admin-label">Name</label>
            <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="admin-field">
            <label className="admin-label">Slug</label>
            <input className="admin-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </div>
          <div className="admin-field admin-field--full">
            <label className="admin-label">Description</label>
            <textarea rows={2} className="admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="admin-field admin-field--full" style={{ alignItems: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-sm">Save Category</button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(confirmId)}
        message="Delete this category?"
        onCancel={() => setConfirmId(null)}
        onConfirm={async () => {
          await adminApi.deleteCategory(confirmId);
          setConfirmId(null);
          load();
        }}
      />
    </div>
  );
}
