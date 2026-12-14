import sanitizeHtmlLib from 'sanitize-html';

export function sanitizeRichHtml(dirty) {
  return sanitizeHtmlLib(String(dirty || ''), {
    allowedTags: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'p', 'br', 'hr', 'blockquote', 'pre', 'code',
      'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u',
      'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
    ],
    allowedAttributes: {
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowProtocolRelative: false,
  });
}

export function sanitizeCmsContentFields(container) {
  if (!container || typeof container !== 'object') return container;
  if (container.about && typeof container.about === 'object') {
    if (typeof container.about.html === 'string') {
      container.about.html = sanitizeRichHtml(container.about.html);
    }
    if (typeof container.about.aboutHtml === 'string') {
      container.about.aboutHtml = sanitizeRichHtml(container.about.aboutHtml);
    }
  }
  if (Array.isArray(container.faqs)) {
    container.faqs = container.faqs.map((faq) =>
      faq && typeof faq === 'object' && typeof faq.a === 'string'
        ? { ...faq, a: sanitizeRichHtml(faq.a) }
        : faq
    );
  }
  return container;
}

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
