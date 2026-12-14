import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  HeartPulse,
  MapPin,
  Repeat,
  ShieldCheck,
  Stethoscope,
  UserPlus,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import AdminStatsCard from '../components/AdminStatsCard';
import AdminTable from '../components/AdminTable';

function statusBadgeClass(status) {
  if (status === 'confirmed' || status === 'completed') return 'admin-badge admin-badge--success';
  if (status === 'cancelled') return 'admin-badge admin-badge--danger';
  return 'admin-badge admin-badge--warn';
}

const QUICK_LINKS = [
  { label: 'Specialties CMS', to: '/admin/specialties', icon: HeartPulse },
  { label: 'Insurance CMS', to: '/admin/insurance', icon: ShieldCheck },
  { label: 'Doctor Inquiries', to: '/admin/doctor-inquiries', icon: UserPlus },
  { label: 'Sitemaps & Bots', to: '/admin/seo/sitemap', icon: Globe },
  { label: '301 Redirects', to: '/admin/seo/redirects', icon: Repeat },
];

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .getDashboard()
      .then(setData)
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'));
  }, []);

  if (error) return <div className="admin-card">{error}</div>;
  if (!data) return <div className="admin-card">Loading live dashboard statistics...</div>;

  const { stats, recentAppointments } = data;

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Live overview across providers, patient leads, CMS pages, and search indexing.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/admin/seo/page-content" className="btn btn-outline-teal btn-sm">
            <Globe size={15} />
            <span>Page Content &amp; SEO</span>
          </Link>
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            <span>View Live Site</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      <div className="admin-stats-grid">
        <Link to="/admin/providers" className="admin-stat-link">
          <AdminStatsCard label="Active Providers" value={stats.providersActive} icon={Stethoscope} />
        </Link>
        <Link to="/admin/appointments" className="admin-stat-link">
          <AdminStatsCard label="Pending Appointments" value={stats.appointmentsPending} icon={CalendarCheck} />
        </Link>
        <Link to="/admin/blogs" className="admin-stat-link">
          <AdminStatsCard label="Published Blogs" value={stats.blogsPublished} icon={FileText} />
        </Link>
        <Link to="/admin/locations" className="admin-stat-link">
          <AdminStatsCard label="Published Locations" value={stats.locationsPublished} icon={MapPin} />
        </Link>
      </div>

      <div className="admin-dash-grid">
        <div className="admin-card" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h2 style={{ fontSize: 18, margin: 0 }}>Recent Appointment Requests</h2>
            <Link
              to="/admin/appointments"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 600, color: 'var(--color-teal-600)' }}
            >
              <span>Manage All</span>
              <ArrowRight size={14} />
            </Link>
          </div>
          <AdminTable
            columns={[
              { key: 'patientName', label: 'Patient' },
              { key: 'caseType', label: 'Case Type' },
              { key: 'phone', label: 'Phone' },
              {
                key: 'status',
                label: 'Status',
                render: (r) => <span className={statusBadgeClass(r.status)}>{r.status}</span>,
              },
              {
                key: 'createdAt',
                label: 'Submitted',
                render: (r) => new Date(r.createdAt).toLocaleString(),
              },
            ]}
            rows={recentAppointments || []}
          />
        </div>

        <div className="admin-card" style={{ marginBottom: 0 }}>
          <h2 style={{ fontSize: 18, marginBottom: 14 }}>Quick Workspace &amp; SEO</h2>
          <div className="admin-shortcut-grid">
            {QUICK_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.to} to={item.to} className="admin-shortcut-tile">
                  <Icon size={17} className="text-teal" style={{ flexShrink: 0 }} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="admin-health-list">
            <div className="admin-health-item">
              <span>Server-Side SEO &amp; JSON-LD</span>
              <span className="admin-badge admin-badge--success" style={{ gap: 4 }}>
                <CheckCircle2 size={12} /> Active
              </span>
            </div>
            <div className="admin-health-item">
              <span>XML Sitemaps &amp; Robots.txt</span>
              <span className="admin-badge admin-badge--success" style={{ gap: 4 }}>
                <CheckCircle2 size={12} /> Live
              </span>
            </div>
            <div className="admin-health-item">
              <span>AI Crawlers (llms.txt / llms-full.txt)</span>
              <span className="admin-badge admin-badge--success" style={{ gap: 4 }}>
                <CheckCircle2 size={12} /> Enabled
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
