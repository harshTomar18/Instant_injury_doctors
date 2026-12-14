import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { sanitizeHtml } from '../utils/sanitize';

export default function PageFAQs({ faqs = [] }) {
  const [openFaq, setOpenFaq] = useState(0);
  const validFaqs = Array.isArray(faqs) ? faqs.filter((f) => f?.q && f?.a) : [];
  if (validFaqs.length === 0) return null;

  return (
    <section className="section">
      <div className="container container--narrow">
        <div style={{ marginBottom: 28 }}>
          <span className="eyebrow">Common Questions</span>
          <h2 style={{ fontSize: 'clamp(26px, 3.2vw, 36px)', marginBottom: 0 }}>
            Frequently <span className="text-teal">Asked</span>
          </h2>
        </div>

        <div className="faq-list">
          {validFaqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={`${faq.q}-${idx}`} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="faq-item__trigger"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                >
                  <span>{faq.q}</span>
                  {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                </button>
                {isOpen && (
                  <div
                    className="faq-item__body"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(faq.a) }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
