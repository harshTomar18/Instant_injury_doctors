import { CalendarCheck, Phone } from 'lucide-react';
import { SITE_CONFIG } from '../data/navigation';
import { useBookingModal } from '../context/bookingModalHook';

export default function CTABanner({
  title = 'Ready to Start Your Recovery?',
  description = 'Same-day appointments are available. Whether you were hurt in a car accident, injured at work, or hurt in a slip & fall, take the first step toward expert care today.',
}) {
  const { openBookingModal } = useBookingModal();

  return (
    <section className="section">
      <div className="container">
        <div className="cta-banner">
          <div>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => openBookingModal()}
            >
              <CalendarCheck size={18} />
              <span>Book Appointment</span>
            </button>
            <a href={SITE_CONFIG.phoneHref} className="btn btn-outline-white btn-lg">
              <Phone size={18} />
              <span>{SITE_CONFIG.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
