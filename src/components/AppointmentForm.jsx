import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CalendarCheck, Loader2 } from 'lucide-react';
import { publicApi } from '../services/publicApi';

const CASE_TYPES = ['Workplace', 'Auto Accident', 'Other'];

function getLocalTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function AppointmentForm({
  title = 'Find Care Near You',
  subtitle = 'Get matched with a board-certified injury specialist today.',
  variant = 'hero',
  defaultProvider = '',
  onSuccess,
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [serverError, setServerError] = useState('');
  const [form, setForm] = useState({
    role: 'Patient',
    name: '',
    phone: '',
    email: '',
    zipCode: '',
    accidentDate: '',
    caseType: 'Auto Accident',
    message: defaultProvider ? `Requesting appointment with ${defaultProvider}` : '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const todayStr = getLocalTodayString();

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your full name.';
    if (!/^\d{10}$/.test(form.phone.trim())) {
      next.phone = 'Phone number must be exactly 10 digits.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address (e.g. name@example.com).';
    }
    if (!/^\d{6}$/.test(form.zipCode.trim())) {
      next.zipCode = 'ZIP code must be exactly 6 digits.';
    }
    if (form.accidentDate && form.accidentDate > todayStr) {
      next.accidentDate = 'Injury date cannot be in the future.';
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validate();
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setServerError('');
    setSubmitting(true);
    try {
      await publicApi.submitAppointment({
        role: form.role,
        patientName: form.name,
        phone: form.phone,
        email: form.email,
        zipCode: form.zipCode,
        accidentDate: form.accidentDate,
        caseType: form.caseType,
        providerName: defaultProvider,
        message: form.message,
        sourcePage: pathname,
      });
      if (onSuccess) onSuccess();
      navigate('/thank-you/', { state: { name: form.name, caseType: form.caseType } });
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to submit request right now. Please try again.';
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const isHero = variant === 'hero';
  const isModal = variant === 'modal';

  return (
    <form
      className={`form-card${isHero ? ' form-card--hero' : ''}${isModal ? ' form-card--modal' : ''}`}
      onSubmit={handleSubmit}
      noValidate
    >
      <h3 className="form-card__title">{title}</h3>
      {!isHero && subtitle && <p className="form-card__sub">{subtitle}</p>}

      <div className="form-grid">
        {variant === 'full' && (
          <div className="form-field form-field--full">
            <span className="form-label">I am a:</span>
            <div className="radio-group">
              {['Patient', 'Attorney / Case Manager'].map((r) => (
                <label
                  key={r}
                  className={`radio-pill${form.role === r ? ' is-selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={r}
                    checked={form.role === r}
                    onChange={update('role')}
                    className="sr-only"
                  />
                  {r}
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="form-field form-field--full">
          <label className="form-label" htmlFor={`name-${variant}`}>
            Full Name
          </label>
          <input
            id={`name-${variant}`}
            type="text"
            className="form-input"
            placeholder="Name"
            value={form.name}
            onChange={update('name')}
          />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor={`phone-${variant}`}>
            Phone *
          </label>
          <input
            id={`phone-${variant}`}
            type="tel"
            inputMode="numeric"
            maxLength={10}
            className="form-input"
            placeholder="10-digit Phone No."
            value={form.phone}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                phone: e.target.value.replace(/\D/g, '').slice(0, 10),
              }))
            }
          />
          {errors.phone && <span className="form-error">{errors.phone}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor={`email-${variant}`}>
            Email *
          </label>
          <input
            id={`email-${variant}`}
            type="email"
            className="form-input"
            placeholder="Email"
            value={form.email}
            onChange={update('email')}
          />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor={`zip-${variant}`}>
            ZIP Code *
          </label>
          <input
            id={`zip-${variant}`}
            type="text"
            inputMode="numeric"
            maxLength={6}
            className="form-input"
            placeholder="6-digit Zip Code"
            value={form.zipCode}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                zipCode: e.target.value.replace(/\D/g, '').slice(0, 6),
              }))
            }
          />
          {errors.zipCode && <span className="form-error">{errors.zipCode}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor={`date-${variant}`}>
            Date of Accident / Injury
          </label>
          <input
            id={`date-${variant}`}
            type="date"
            max={todayStr}
            className="form-input"
            value={form.accidentDate}
            onChange={update('accidentDate')}
          />
          {errors.accidentDate && <span className="form-error">{errors.accidentDate}</span>}
        </div>

        <div className="form-field form-field--full">
          <span className="form-label">What type of case best describes your injury?*</span>
          {isHero ? (
            <div className="radio-inline-group">
              {CASE_TYPES.map((ct) => (
                <label key={ct} className="radio-inline">
                  <input
                    type="radio"
                    name={`caseType-${variant}`}
                    value={ct}
                    checked={form.caseType === ct}
                    onChange={update('caseType')}
                  />
                  <span>{ct}</span>
                </label>
              ))}
            </div>
          ) : (
            <div className="radio-group">
              {CASE_TYPES.map((ct) => (
                <label
                  key={ct}
                  className={`radio-pill${form.caseType === ct ? ' is-selected' : ''}`}
                >
                  <input
                    type="radio"
                    name={`caseType-${variant}`}
                    value={ct}
                    checked={form.caseType === ct}
                    onChange={update('caseType')}
                    className="sr-only"
                  />
                  {ct}
                </label>
              ))}
            </div>
          )}
        </div>

        {variant !== 'hero' && variant !== 'modal' && (
          <div className="form-field form-field--full">
            <label className="form-label" htmlFor={`msg-${variant}`}>
              Message (Optional)
            </label>
            <textarea
              id={`msg-${variant}`}
              rows={3}
              className="form-textarea"
              placeholder="Tell us about your symptoms or preferred location"
              value={form.message}
              onChange={update('message')}
            />
          </div>
        )}

        <div className="form-field form-field--full" style={{ marginTop: 6 }}>
          {serverError && (
            <div className="form-error" style={{ marginBottom: 8 }}>
              {serverError}
            </div>
          )}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', borderRadius: isHero ? 'var(--radius-pill)' : undefined }}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="spin" />
                <span>Submitting Request...</span>
              </>
            ) : (
              <>
                {!isHero && <CalendarCheck size={18} />}
                <span>Submit Request</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
