import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SpecialtyCard({ specialty }) {
  return (
    <article className="card specialty-card">
      <img
        src={specialty.image}
        alt={specialty.title}
        className="specialty-card__img"
        loading="lazy"
      />
      <div className="specialty-card__body">
        <h3>{specialty.title}</h3>
        <p>{specialty.description}</p>
        <Link to={specialty.to} className="specialty-card__link">
          <span>Know More</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}
