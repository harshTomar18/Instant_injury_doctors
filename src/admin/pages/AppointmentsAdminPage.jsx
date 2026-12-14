import { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import AdminTable from '../components/AdminTable';
import Pagination from '../components/Pagination';
import SearchFilter from '../components/SearchFilter';

export default function AppointmentsAdminPage() {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    const res = await adminApi.listAppointments({ page, limit: 25, search, status });
    setRows(res.data || []);
    setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
  }, [page, search, status]);

  useEffect(() => {
    let active = true;
    adminApi.listAppointments({ page, limit: 25, search, status }).then((res) => {
      if (!active) return;
      setRows(res.data || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    });
    return () => {
      active = false;
    };
  }, [page, search, status]);

  const handleStatus = async (id, nextStatus) => {
    await adminApi.updateAppointment(id, { status: nextStatus });
    load();
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Appointments &amp; Leads</h1>
          <p>Review patient booking requests, update status, and export CSV reports.</p>
        </div>
        <a href="/api/admin/appointments/export" className="btn btn-outline-teal btn-sm">
          <Download size={16} />
          <span>Export CSV</span>
        </a>
      </div>

      <div className="admin-card">
        <SearchFilter search={search} onSearch={(v) => { setSearch(v); setPage(1); }} placeholder="Search patient, email, phone...">
          <select className="admin-input" style={{ width: 'auto' }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </SearchFilter>

        <AdminTable
          columns={[
            { key: 'patientName', label: 'Patient' },
            { key: 'phone', label: 'Phone' },
            { key: 'email', label: 'Email' },
            { key: 'caseType', label: 'Case Type' },
            { key: 'zipCode', label: 'ZIP' },
            {
              key: 'status',
              label: 'Status',
              render: (r) => (
                <select
                  className="admin-input"
                  style={{ padding: '6px 8px', width: 'auto' }}
                  value={r.status}
                  onChange={(e) => handleStatus(r._id, e.target.value)}
                >
                  <option value="pending">pending</option>
                  <option value="confirmed">confirmed</option>
                  <option value="completed">completed</option>
                  <option value="cancelled">cancelled</option>
                </select>
              ),
            },
            {
              key: 'createdAt',
              label: 'Created',
              render: (r) => new Date(r.createdAt).toLocaleDateString(),
            },
          ]}
          rows={rows}
        />

        <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={setPage} />
      </div>
    </div>
  );
}
