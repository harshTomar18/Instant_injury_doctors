import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Globe, Loader2, Lock, Mail, ShieldCheck, Stethoscope } from 'lucide-react';
import { useAuth } from '../../context/authHook';
import { SITE_CONFIG } from '../../data/navigation';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-wrap notranslate">
      <div className="admin-login-shell">
        <div className="admin-login-brand">
          <div>
            <img
              src={SITE_CONFIG.footerLogo || SITE_CONFIG.logo}
              alt={SITE_CONFIG.brandName}
              className="admin-login-brand__logo"
            />
            <h2 style={{ fontSize: 26, lineHeight: 1.2, marginTop: 24, marginBottom: 10, color: '#ffffff' }}>
              Injury Care CMS &amp; SEO Command Center
            </h2>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.78)', marginBottom: 0 }}>
              Manage providers, specialty &amp; insurance pages, patient inquiries, and live Google Schema from one place.
            </p>
          </div>

          <div className="admin-login-brand__features">
            <div className="admin-login-feature">
              <Stethoscope size={17} className="text-teal" />
              <span>Providers, Specialties &amp; Insurance CMS</span>
            </div>
            <div className="admin-login-feature">
              <Globe size={17} className="text-teal" />
              <span>Server-Side SEO, Sitemaps &amp; JSON-LD</span>
            </div>
            <div className="admin-login-feature">
              <ShieldCheck size={17} className="text-teal" />
              <span>Role-Based Access &amp; Protected Sessions</span>
            </div>
          </div>
        </div>

        <form className="admin-login-card" onSubmit={handleSubmit}>
          <div style={{ marginBottom: 22 }}>
            <img
              src={SITE_CONFIG.logo}
              alt={SITE_CONFIG.brandName}
              style={{ height: 42, width: 'auto', marginBottom: 14, objectFit: 'contain' }}
            />
            <h1 style={{ fontSize: 23, marginBottom: 4 }}>Admin Sign In</h1>
            <p style={{ fontSize: 13.5, color: 'var(--color-text-muted)', marginBottom: 0 }}>
              Enter your administrator or editor credentials to continue.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                background: '#fee2e2',
                color: '#991b1b',
                padding: '10px 12px',
                borderRadius: 8,
                fontSize: 13.5,
                fontWeight: 500,
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          <div className="admin-field" style={{ marginBottom: 14 }}>
            <label className="admin-label" htmlFor="adm-email">
              Email Address
            </label>
            <div className="admin-input-icon-wrap">
              <Mail size={16} className="admin-input-icon" />
              <input
                id="adm-email"
                type="email"
                className="admin-input admin-input--with-icon"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="admin-field" style={{ marginBottom: 22 }}>
            <label className="admin-label" htmlFor="adm-pass">
              Password
            </label>
            <div className="admin-input-icon-wrap">
              <Lock size={16} className="admin-input-icon" />
              <input
                id="adm-pass"
                type={showPass ? 'text' : 'password'}
                className="admin-input admin-input--with-icon"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="admin-pass-toggle"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                title={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={17} className="spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight size={17} />
              </>
            )}
          </button>

          <div style={{ marginTop: 18, textAlign: 'center' }}>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13.5,
                fontWeight: 600,
                color: 'var(--color-teal-600)',
              }}
            >
              <ArrowLeft size={14} />
              <span>Back to Website</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
