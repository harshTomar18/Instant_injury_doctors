import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProviderCard from './ProviderCard';

export default function ProviderCarousel({ providers }) {
  const viewportRef = useRef(null);
  const looped = [...providers, ...providers];

  const nudge = (dir) => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  return (
    <div className="provider-carousel">
      <button
        type="button"
        className="carousel-arrow carousel-arrow--prev"
        onClick={() => nudge(-1)}
        aria-label="Previous providers"
      >
        <ChevronLeft size={20} />
      </button>

      <div className="provider-carousel__viewport" ref={viewportRef}>
        <div className="provider-carousel__track">
          {looped.map((provider, idx) => (
            <div key={`${provider.id}-${idx}`} className="provider-carousel__slide">
              <ProviderCard provider={provider} />
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="carousel-arrow carousel-arrow--next"
        onClick={() => nudge(1)}
        aria-label="Next providers"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
