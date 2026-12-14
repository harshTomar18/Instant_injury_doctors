import { useEffect } from 'react';
import { useSite } from '../context/siteHook';

function upsertMeta(attr, key, content) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function SEO({
  title,
  description,
  keywords = '',
  canonical = '',
  author = '',
  noIndex = false,
  path = '/',
  image = '/assets/Fab-Icon-IID.png',
  type = 'website',
  schema,
  schemaJson = '',
}) {
  const { settings } = useSite();

  useEffect(() => {
    const baseDomain = (settings?.domain || window.location.origin).replace(/\/+$/, '');
    const fullTitle = title || `${settings?.siteName || 'Instant Injury Doctors'} | Find Best Injury Doctors`;
    const canonicalUrl =
      canonical?.trim() || `${baseDomain}${path.startsWith('/') ? path : `/${path}`}`;
    const absoluteImg = image.startsWith('http') ? image : `${baseDomain}${image}`;

    const authorName = author || settings?.siteName || 'Instant Injury Doctors';
    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'keywords', keywords);
    upsertMeta('name', 'author', authorName);
    upsertMeta(
      'name',
      'robots',
      noIndex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', absoluteImg);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', absoluteImg);

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    const existingScript = document.getElementById('ld-json-seo');
    if (existingScript) existingScript.remove();

    let resolvedSchema = schema;
    if (!resolvedSchema && schemaJson) {
      try {
        resolvedSchema = JSON.parse(schemaJson);
      } catch {
        resolvedSchema = null;
      }
    }

    if (!resolvedSchema) {
      const cleanPath = String(path || '/').replace(/^\/|\/$/g, '').toLowerCase();
      const siteName = settings?.siteName || 'Instant Injury Doctors';
      const phone = settings?.phoneDisplay || '1-888-669-1947';
      if (cleanPath === '' || cleanPath === 'home') {
        resolvedSchema = {
          '@context': 'https://schema.org',
          '@type': 'MedicalOrganization',
          name: siteName,
          url: canonicalUrl,
          telephone: phone,
          description,
        };
      } else if (cleanPath === 'about-us') {
        resolvedSchema = {
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: fullTitle,
          url: canonicalUrl,
          description,
          mainEntity: { '@type': 'MedicalOrganization', name: siteName, telephone: phone },
        };
      } else if (cleanPath === 'contact-us') {
        resolvedSchema = {
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: fullTitle,
          url: canonicalUrl,
          description,
          mainEntity: { '@type': 'MedicalOrganization', name: siteName, telephone: phone },
        };
      } else if (type === 'article') {
        resolvedSchema = {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: fullTitle,
          description,
          image: absoluteImg,
          mainEntityOfPage: canonicalUrl,
          publisher: { '@type': 'Organization', name: siteName },
        };
      } else {
        resolvedSchema = {
          '@context': 'https://schema.org',
          '@type': 'MedicalWebPage',
          name: fullTitle,
          url: canonicalUrl,
          description,
          primaryImageOfPage: absoluteImg,
        };
      }
    }

    if (resolvedSchema) {
      const script = document.createElement('script');
      script.id = 'ld-json-seo';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(resolvedSchema);
      document.head.appendChild(script);
    }
  }, [title, description, keywords, canonical, author, noIndex, path, image, type, schema, schemaJson, settings]);

  return null;
}
