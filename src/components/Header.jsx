import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Phone, Mail, Clock, ChevronDown, Menu, X } from 'lucide-react';
import { FaFacebookF, FaInstagram } from 'react-icons/fa';
import { HEADER_NAV, SITE_CONFIG } from '../data/navigation';
import { useBookingModal } from '../context/bookingModalHook';
import { publicApi } from '../services/publicApi';
import LanguageSwitcher from './LanguageSwitcher';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMobileDropdown, setOpenMobileDropdown] = useState(null);
  const [dynamicNavPages, setDynamicNavPages] = useState([]);
  const { openBookingModal } = useBookingModal();

  useEffect(() => {
    let active = true;
    const loadNav = () => {
      publicApi
        .getPageNavItems()
        .then((items) => {
          if (active && Array.isArray(items)) setDynamicNavPages(items);
        })
        .catch(() => {});
    };
    loadNav();
    window.addEventListener('cms-nav-updated', loadNav);
    return () => {
      active = false;
      window.removeEventListener('cms-nav-updated', loadNav);
    };
  }, []);

  const navItems = useMemo(() => {
    const extraInsurance = dynamicNavPages.filter((p) => p.sections?.isInsurance);
    const extraSpecialties = dynamicNavPages.filter((p) => p.sections?.isSpecialty);

    return HEADER_NAV.map((item) => {
      if (item.label === 'Insurance' && item.children) {
        const existingSlugs = new Set(item.children.map((c) => c.to.replace(/^\/|\/$/g, '').toLowerCase()));
        const additions = extraInsurance
          .filter((p) => !existingSlugs.has(p.slug.toLowerCase()))
          .map((p) => ({ label: p.title || p.slug, to: `/${p.slug}/` }));
        return additions.length ? { ...item, children: [...item.children, ...additions] } : item;
      }
      if (item.label === 'Specialty' && item.children) {
        const existingSlugs = new Set(item.children.map((c) => c.to.replace(/^\/|\/$/g, '').toLowerCase()));
        const additions = extraSpecialties
          .filter((p) => !existingSlugs.has(p.slug.toLowerCase()))
          .map((p) => ({ label: p.title || p.slug, to: `/${p.slug}/` }));
        return additions.length ? { ...item, children: [...item.children, ...additions] } : item;
      }
      return item;
    });
  }, [dynamicNavPages]);

  return (
    <>
      <div className="topbar">
        <div className="container topbar__inner">
          <div className="topbar__left">
            <a href={SITE_CONFIG.phoneHref} className="topbar__item notranslate">
              <Phone size={14} />
              <span>{SITE_CONFIG.phoneDisplay}</span>
            </a>
            <a href={`mailto:${SITE_CONFIG.email}`} className="topbar__item notranslate">
              <Mail size={14} />
              <span>{SITE_CONFIG.email}</span>
            </a>
            <span className="topbar__item">
              <Clock size={14} />
              <span>{SITE_CONFIG.hours}</span>
            </span>
          </div>
          <div className="topbar__right">
            <LanguageSwitcher mountWidget />
            <a
              href={SITE_CONFIG.socials.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="topbar__social"
              aria-label="Facebook"
            >
              <FaFacebookF size={12} />
            </a>
            <a
              href={SITE_CONFIG.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="topbar__social"
              aria-label="Instagram"
            >
              <FaInstagram size={13} />
            </a>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container header__inner">
          <Link to="/" className="header__logo" aria-label={SITE_CONFIG.brandName}>
            <img src={SITE_CONFIG.logo} alt={SITE_CONFIG.brandName} />
          </Link>

          <nav className="nav-desktop" aria-label="Main navigation">
            {navItems.map((item) =>
              item.children ? (
                <div className="nav-item" key={item.label}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown size={15} />
                  </NavLink>
                  <div className="nav-dropdown">
                    {item.children.map((sub) => (
                      <NavLink
                        key={sub.to}
                        to={sub.to}
                        className={({ isActive }) =>
                          `nav-dropdown__link${isActive ? ' active' : ''}`
                        }
                      >
                        {sub.label}
                      </NavLink>
                    ))}
                  </div>
                </div>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="header__actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ borderRadius: 'var(--radius-pill)' }}
              onClick={() => openBookingModal()}
            >
              Request Appointment
            </button>
            <button
              type="button"
              className="mobile-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mobile-drawer${mobileOpen ? ' is-open' : ''}`}
        onClick={() => {
          setMobileOpen(false);
          setOpenMobileDropdown(null);
        }}
      >
        <div className="mobile-drawer__panel" onClick={(e) => e.stopPropagation()}>
          <div className="mobile-drawer__head">
            <img src={SITE_CONFIG.logo} alt={SITE_CONFIG.brandName} style={{ height: 34 }} />
            <button
              type="button"
              className="mobile-toggle"
              style={{ display: 'inline-flex' }}
              onClick={() => {
                setMobileOpen(false);
                setOpenMobileDropdown(null);
              }}
              aria-label="Close navigation menu"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="mobile-nav-list" aria-label="Mobile navigation">
            {navItems.map((item) => {
              const hasChildren = Array.isArray(item.children) && item.children.length > 0;
              const isExpanded = openMobileDropdown === item.label;
              return (
                <div key={item.label}>
                  {hasChildren ? (
                    <button
                      type="button"
                      className="mobile-nav-link"
                      aria-expanded={isExpanded}
                      onClick={() => setOpenMobileDropdown(isExpanded ? null : item.label)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'none',
                        border: 'none',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={16}
                        style={{
                          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                        }}
                      />
                    </button>
                  ) : (
                    <NavLink
                      to={item.to}
                      className="mobile-nav-link"
                      onClick={() => {
                        setMobileOpen(false);
                        setOpenMobileDropdown(null);
                      }}
                    >
                      {item.label}
                    </NavLink>
                  )}
                  {hasChildren && isExpanded && (
                    <div className="mobile-subnav">
                      {item.children.map((sub) => (
                        <NavLink
                          key={sub.to}
                          to={sub.to}
                          onClick={() => {
                            setMobileOpen(false);
                            setOpenMobileDropdown(null);
                          }}
                        >
                          {sub.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <Link
              to="/blogs/"
              className="mobile-nav-link"
              onClick={() => setMobileOpen(false)}
            >
              Blogs
            </Link>
          </nav>

          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%' }}
            onClick={() => {
              setMobileOpen(false);
              openBookingModal();
            }}
          >
            Request Appointment
          </button>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13.5, color: 'var(--color-text-muted)', paddingTop: 8 }}>
            <div className="notranslate">
              <div>{SITE_CONFIG.phoneDisplay}</div>
              <div>{SITE_CONFIG.hours}</div>
            </div>
            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </>
  );
}
