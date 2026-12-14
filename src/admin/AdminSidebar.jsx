import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  CalendarCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Database,
  FileText,
  Globe,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Settings,
  Stethoscope,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/navigation';

export default function AdminSidebar({ collapsed, onToggle, mobileOpen, onCloseMobile }) {
  // All dropdown groups collapsed by default on initial load
  const [inquiriesOpen, setInquiriesOpen] = useState(false);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [seoOpen, setSeoOpen] = useState(false);

  const linkClass = ({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`;

  return (
    <aside
      className={`admin-sidebar${collapsed ? ' is-collapsed' : ''}${mobileOpen ? ' is-mobile-open' : ''}`}
      aria-label="Admin navigation"
    >
      <div className="admin-sidebar__brand">
        {!collapsed && (
          <img
            src={SITE_CONFIG.footerLogo || SITE_CONFIG.logo}
            alt={SITE_CONFIG.brandName}
            style={{ height: 34, width: 'auto', objectFit: 'contain' }}
          />
        )}
        <button
          type="button"
          className="admin-action-btn"
          style={{ background: 'rgba(255,255,255,0.1)', borderColor: 'transparent', color: '#fff' }}
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
      </div>

      <nav className="admin-sidebar__nav">
        <NavLink to="/admin/dashboard" className={linkClass} onClick={onCloseMobile}>
          <LayoutDashboard size={18} />
          {!collapsed && <span>Dashboard</span>}
        </NavLink>

        <NavLink to="/admin/providers" className={linkClass} onClick={onCloseMobile}>
          <Stethoscope size={18} />
          {!collapsed && <span>Providers</span>}
        </NavLink>

        <div>
          <button
            type="button"
            className="admin-nav-group-btn"
            onClick={() => setInquiriesOpen((v) => !v)}
            aria-expanded={inquiriesOpen}
          >
            <CalendarCheck size={18} />
            {!collapsed && (
              <>
                <span style={{ flex: 1 }}>Inquiries</span>
                <ChevronDown
                  size={16}
                  style={{
                    transform: inquiriesOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.15s',
                  }}
                />
              </>
            )}
          </button>
          {inquiriesOpen && !collapsed && (
            <div className="admin-nav-sub">
              <NavLink to="/admin/appointments" className={linkClass} onClick={onCloseMobile}>
                <span>Appointments</span>
              </NavLink>
              <NavLink to="/admin/doctor-inquiries" className={linkClass} onClick={onCloseMobile}>
                <span>Doctor Inquiries</span>
              </NavLink>
            </div>
          )}
        </div>

        <NavLink to="/admin/blogs" className={linkClass} onClick={onCloseMobile}>
          <FileText size={18} />
          {!collapsed && <span>Blogs</span>}
        </NavLink>

        <div>
          <button
            type="button"
            className="admin-nav-group-btn"
            onClick={() => setDirectoryOpen((v) => !v)}
            aria-expanded={directoryOpen}
          >
            <Layers size={18} />
            {!collapsed && (
              <>
                <span style={{ flex: 1 }}>Pages &amp; Care</span>
                <ChevronDown
                  size={16}
                  style={{
                    transform: directoryOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.15s',
                  }}
                />
              </>
            )}
          </button>
          {directoryOpen && !collapsed && (
            <div className="admin-nav-sub">
              <NavLink to="/admin/categories" className={linkClass} onClick={onCloseMobile}>
                <span>Categories</span>
              </NavLink>
              <NavLink to="/admin/locations" className={linkClass} onClick={onCloseMobile}>
                <span>Locations</span>
              </NavLink>
              <NavLink to="/admin/specialties" className={linkClass} onClick={onCloseMobile}>
                <span>Specialties</span>
              </NavLink>
              <NavLink to="/admin/insurance" className={linkClass} onClick={onCloseMobile}>
                <span>Insurance</span>
              </NavLink>
            </div>
          )}
        </div>

        <NavLink to="/admin/faqs" className={linkClass} onClick={onCloseMobile}>
          <HelpCircle size={18} />
          {!collapsed && <span>FAQs</span>}
        </NavLink>

        <NavLink to="/admin/master" className={linkClass} onClick={onCloseMobile}>
          <Database size={18} />
          {!collapsed && <span>Master Data</span>}
        </NavLink>

        <div>
          <button
            type="button"
            className="admin-nav-group-btn"
            onClick={() => setSeoOpen((v) => !v)}
            aria-expanded={seoOpen}
          >
            <Globe size={18} />
            {!collapsed && (
              <>
                <span style={{ flex: 1 }}>SEO</span>
                <ChevronDown
                  size={16}
                  style={{
                    transform: seoOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.15s',
                  }}
                />
              </>
            )}
          </button>
          {seoOpen && !collapsed && (
            <div className="admin-nav-sub">
              <NavLink to="/admin/seo/sitemap" className={linkClass} onClick={onCloseMobile}>
                <span>Sitemap &amp; URLs</span>
              </NavLink>
              <NavLink to="/admin/seo/redirects" className={linkClass} onClick={onCloseMobile}>
                <span>301 Redirects</span>
              </NavLink>
              <NavLink to="/admin/seo/page-content" className={linkClass} onClick={onCloseMobile}>
                <span>Page Content</span>
              </NavLink>
            </div>
          )}
        </div>

        <NavLink to="/admin/settings" className={linkClass} onClick={onCloseMobile}>
          <Settings size={18} />
          {!collapsed && <span>Settings</span>}
        </NavLink>
      </nav>
    </aside>
  );
}
