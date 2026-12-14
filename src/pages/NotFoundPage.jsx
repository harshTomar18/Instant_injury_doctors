import { Link } from 'react-router-dom';
import SEO from '../components/SEO';

export default function NotFoundPage() {
  return (
    <>
      <SEO
        title="Page Not Found - Instant Injury Doctor"
        description="The page you requested could not be found."
        path="/404"
      />
      <section className="section section--light" style={{ textAlign: 'center', padding: '96px 0' }}>
        <div className="container container--narrow">
          <span className="eyebrow">404 Error</span>
          <h1>Page Not Found</h1>
          <p style={{ marginBottom: 28 }}>
            The page you are looking for may have moved. Use the links below to find a doctor
            or request an appointment.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn-primary">
              Return Home
            </Link>
            <Link to="/providers/" className="btn btn-outline-teal">
              Find Providers
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
