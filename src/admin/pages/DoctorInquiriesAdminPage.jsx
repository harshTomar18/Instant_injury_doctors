import { useCallback, useEffect, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import AdminTable from '../components/AdminTable';
import ConfirmDialog from '../components/ConfirmDialog';
import SearchFilter from '../components/SearchFilter';

export default function DoctorInquiriesAdminPage() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [confirmId, setConfirmId] = useState(null);

  const load = useCallback(async () => {
    const res = await adminApi.listInquiries({ status, search, limit: 50 });
    setRows(res.data || []);
  }, [status, search]);

  useEffect(() => {
    let active = true;
    adminApi.listInquiries({ status, search, limit: 50 }).then((res) => {
      if (active) setRows(res.data || []);
    });
    return () => {
      active = false;
    };
  }, [status, search]);

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Doctor &amp; Partner Inquiries</h1>
          <p>Review physician applications to join the Instant Injury Doctors network.</p>
        </div>
        <a href="/api/admin/doctor-inquiries/export" className="btn btn-outline-teal btn-sm">
          <Download size={16} />
          <span>Export CSV</span>
        </a>
      </div>

      <div className="admin-card">
        <SearchFilter search={search} onSearch={setSearch} placeholder="Search doctor or practice...">
          <select className="admin-input" style={{ width: 'auto' }} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="reviewed">Reviewed</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </SearchFilter>

        <AdminTable
          columns={[
            { key: 'fullName', label: 'Doctor' },
            { key: 'specialty', label: 'Specialty' },
            { key: 'practiceName', label: 'Practice' },
            { key: 'email', label: 'Email' },
            {
              key: 'status',
              label: 'Status',
              render: (r) => (
                <select
                  className="admin-input"
                  style={{ padding: '6px 8px', width: 'auto' }}
                  value={r.status}
                  onChange={(e) => adminApi.updateInquiry(r._id, { status: e.target.value }).then(load)}
                >
                  <option value="pending">pending</option>
                  <option value="reviewed">reviewed</option>
                  <option value="approved">approved</option>
                  <option value="rejected">rejected</option>
                </select>
              ),
            },
            {
              key: 'actions',
              label: 'Actions',
              render: (r) => (
                <button
                  type="button"
                  className="admin-action-btn admin-action-btn--danger"
                  title="Delete"
                  aria-label="Delete inquiry"
                  onClick={() => setConfirmId(r._id)}
                >
                  <Trash2 size={17} />
                </button>
              ),
            },
          ]}
          rows={rows}
        />
      </div>

      <ConfirmDialog
        open={Boolean(confirmId)}
        message="Delete this doctor inquiry permanently?"
        onCancel={() => setConfirmId(null)}
        onConfirm={async () => {
          await adminApi.deleteInquiry(confirmId);
          setConfirmId(null);
          load();
        }}
      />
    </div>
  );
}
