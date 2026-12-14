import { Link } from 'react-router-dom';
import { Phone, Mail, Clock } from 'lucide-react';
import { FaFacebookF, FaInstagram } from 'react-icons/fa';
import { FOOTER_NAV, SITE_CONFIG } from '../data/navigation';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <Link to="/">
              <img
                src={SITE_CONFIG.footerLogo}
                alt={SITE_CONFIG.brandName}
                className="footer__logo"
                style={{ filter: 'none' }}
              />
            </Link>
            <p style={{ fontSize: 14.5, lineHeight: 1.6 }}>
              The leading network for accident &amp; injury care across New York, New Jersey,
              and Connecticut. Accepting Workers&apos; Comp and No-Fault.
            </p>
            <div className="footer__socials">
              <a
                href={SITE_CONFIG.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="topbar__social"
                aria-label="Facebook"
              >
                <FaFacebookF size={13} />
              </a>
              <a
                href={SITE_CONFIG.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="topbar__social"
                aria-label="Instagram"
              >
                <FaInstagram size={14} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="footer__heading">Navigation</h4>
            <ul className="footer__links">
              {FOOTER_NAV.navigation.map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer__heading">Specialties</h4>
            <ul className="footer__links">
              {FOOTER_NAV.specialties.map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer__heading">Insurance</h4>
            <ul className="footer__links">
              {FOOTER_NAV.insurance.map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer__heading">Contact</h4>
            <ul className="footer__links">
              <li>
                <a href={SITE_CONFIG.phoneHref} className="topbar__item">
                  <Phone size={14} />
                  <span>{SITE_CONFIG.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${SITE_CONFIG.email}`} className="topbar__item">
                  <Mail size={14} />
                  <span>{SITE_CONFIG.email}</span>
                </a>
              </li>
              <li className="topbar__item">
                <Clock size={14} />
                <span>{SITE_CONFIG.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <div>&copy; {CURRENT_YEAR} Instant Injury Doctor | All Rights Reserved.</div>
          <div style={{ display: 'flex', gap: 16 }}>
            <Link to="/contact-us/">Privacy Policy</Link>
            <span>&middot;</span>
            <Link to="/contact-us/">Terms of Use</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
