import DOMPurify from 'dompurify';

export function sanitizeHtml(dirty) {
  return DOMPurify.sanitize(String(dirty || ''), {
    ALLOWED_TAGS: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'p', 'br', 'hr', 'blockquote', 'pre', 'code',
      'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u',
      'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span',
    ],
    ALLOWED_ATTR: ['href', 'name', 'target', 'rel', 'src', 'alt', 'title', 'width', 'height', 'class'],
    ALLOW_DATA_ATTR: false,
  });
}
