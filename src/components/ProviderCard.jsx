import { Accessibility, Clock, Heart, MapPin, Phone, Star, UserCheck } from 'lucide-react';
import { SITE_CONFIG } from '../data/navigation';
import { useBookingModal } from '../context/bookingModalHook';
import { useSite } from '../context/siteHook';

export default function ProviderCard({ provider }) {
  const { openBookingModal } = useBookingModal();
  const { settings } = useSite();
  const providerPhone = (provider.phone || '').trim();
  const phoneDisplay = providerPhone || settings?.phoneDisplay || SITE_CONFIG.phoneDisplay;
  const phoneHref = providerPhone
    ? `tel:${providerPhone.replace(/[^\d+]/g, '')}`
    : settings?.phoneHref || `tel:${phoneDisplay}`;
  const fullStars = Math.round(provider.rating || 4.8);
  const insuranceTags = provider.badges.filter((b) =>
    /Workers|No-Fault/i.test(b)
  );
  const displayInsurance =
    insuranceTags.length > 0 ? insuranceTags : ["Workers' Comp", 'No-Fault'];

  return (
    <article className="card provider-card">
      <div className="provider-card__media">
        <img
          src={provider.image}
          alt={provider.name}
          className="provider-card__photo"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = '/assets/providers/dummyimg.jpg';
          }}
        />
        <div className="provider-card__media-badges">
          <span className="pill-overlay pill-overlay--verified">
            <span className="dot-teal" />
            Verified
          </span>
          {provider.borough && (
            <span className="pill-overlay">
              <MapPin size={12} className="text-teal" />
              <span>{provider.borough}</span>
            </span>
          )}
        </div>
      </div>

      <div className="provider-card__body">
        <div>
          <h3 className="provider-card__name">{provider.name}</h3>
          <div className="provider-card__spec">{provider.specialty}</div>
        </div>

        <div className="provider-card__rating">
          <span className="provider-card__stars" aria-label={`${provider.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={15}
                fill={i < fullStars ? 'currentColor' : 'none'}
                strokeWidth={1.8}
              />
            ))}
          </span>
          <strong>{provider.rating.toFixed(1)}</strong>
          <span style={{ color: 'var(--color-text-muted)' }}>({provider.reviews} reviews)</span>
        </div>

        <div className="provider-features">
          <div className="provider-feature">
            <span className="provider-feature__icon">
              <Clock size={14} />
            </span>
            <span>Same-Day</span>
          </div>
          <div className="provider-feature">
            <span className="provider-feature__icon">
              <Accessibility size={14} />
            </span>
            <span>Wheelchair Access</span>
          </div>
          <div className="provider-feature">
            <span className="provider-feature__icon">
              <UserCheck size={14} />
            </span>
            <span>Accepting New Patients</span>
          </div>
          <div className="provider-feature">
            <span className="provider-feature__icon">
              <Heart size={14} />
            </span>
            <span>Se Habla Español</span>
          </div>
        </div>

        <div className="provider-card__insurances">
          {displayInsurance.map((badge) => (
            <span key={badge} className="provider-ins-pill">
              {badge}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
            onClick={() => openBookingModal({ providerName: provider.name })}
          >
            Book Appointment
          </button>
          <a
            href={phoneHref}
            className="btn btn-outline-teal btn-sm notranslate"
            style={{ padding: '0 12px', flexShrink: 0 }}
            aria-label={`Call ${phoneDisplay}`}
            title={`Call ${phoneDisplay}`}
          >
            <Phone size={16} />
          </a>
        </div>
      </div>
    </article>
  );
}
