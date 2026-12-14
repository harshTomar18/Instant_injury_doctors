import { ExternalLink, LogOut, Menu } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authHook';

export default function AdminHeader({ onOpenMobile }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <header className="admin-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          type="button"
          className="admin-action-btn"
          onClick={onOpenMobile}
          aria-label="Toggle mobile sidebar"
          title="Menu"
        >
          <Menu size={18} />
        </button>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-muted)' }}>
          Content &amp; SEO Management
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Link to="/" target="_blank" className="btn btn-outline-teal btn-sm">
          <ExternalLink size={15} />
          <span>View Site</span>
        </Link>
        {user && (
          <div style={{ fontSize: 13.5, textAlign: 'right' }}>
            <div style={{ fontWeight: 700 }}>{user.name}</div>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{user.role}</div>
          </div>
        )}
        <button
          type="button"
          className="admin-action-btn admin-action-btn--danger"
          onClick={handleLogout}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}
