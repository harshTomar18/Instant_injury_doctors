export function generatePageSeoAndSchema({
  type = 'page',
  slug = '',
  title = '',
  description = '',
  category = '',
  location = '',
  group = '',
  image = '',
  faqs = [],
  site = {},
}) {
  const baseDomain = String(site.domain || window.location.origin).replace(/\/+$/, '');
  const cleanSlug = String(slug || '').replace(/^\/|\/$/g, '');
  const canonicalPath = !cleanSlug || cleanSlug === 'home' ? '/' : `/${cleanSlug}/`;
  const canonical = `${baseDomain}${canonicalPath}`;
  const siteName = site.siteName || 'Instant Injury Doctors';
  const phone = site.phoneDisplay || '1-888-669-1947';
  const email = site.email || 'info@instantinjurydoctors.com';
  const absImage = image
    ? image.startsWith('http')
      ? image
      : `${baseDomain}${image.startsWith('/') ? image : `/${image}`}`
    : `${baseDomain}/assets/specialties/pain-management-1024x683.png`;

  // Derive clean page-specific keywords
  const kwSet = new Set();
  if (cleanSlug === 'home') {
    ['injury doctor', 'car accident doctor', 'no-fault doctor', 'workers compensation doctor', 'pain management nyc', 'orthopedic specialist'].forEach((k) => kwSet.add(k));
  } else if (cleanSlug === 'about-us') {
    ['about instant injury doctors', 'accident injury specialists ny', 'board certified injury doctors', 'workers comp network'].forEach((k) => kwSet.add(k));
  } else if (cleanSlug === 'specialty') {
    ['pain management specialists', 'chiropractic care nyc', 'orthopedic treatment', 'physical performance therapy'].forEach((k) => kwSet.add(k));
  } else if (cleanSlug === 'contact-us') {
    ['contact instant injury doctors', 'book injury appointment nyc', 'same day accident doctor'].forEach((k) => kwSet.add(k));
  } else {
    const slugWords = cleanSlug.replace(/-/g, ' ');
    if (slugWords) kwSet.add(slugWords);
    if (group) kwSet.add(group.toLowerCase());
    if (location) kwSet.add(`${location.toLowerCase()} injury doctor`);
    if (category) kwSet.add(category.replace(/-/g, ' '));
    kwSet.add('no-fault doctor');
    kwSet.add('workers compensation doctor');
  }
  const keywords = Array.from(kwSet).join(', ');

  // Build rich Schema JSON-LD
  let schema;
  if (cleanSlug === 'home') {
    schema = {
      '@context': 'https://schema.org',
      '@type': 'MedicalOrganization',
      name: siteName,
      url: baseDomain,
      telephone: phone,
      email,
      areaServed: ['New York', 'New Jersey', 'Connecticut'],
      medicalSpecialty: ['PainManagement', 'Orthopedic', 'Chiropractic', 'PhysicalTherapy'],
      description,
    };
  } else if (cleanSlug === 'about-us') {
    schema = {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: title || `About ${siteName}`,
      url: canonical,
      description,
      mainEntity: {
        '@type': 'MedicalOrganization',
        name: siteName,
        foundingDate: '2009',
        telephone: phone,
      },
    };
  } else if (cleanSlug === 'contact-us') {
    schema = {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: title || `Contact ${siteName}`,
      url: canonical,
      description,
      mainEntity: {
        '@type': 'MedicalOrganization',
        name: siteName,
        telephone: phone,
        email,
        openingHours: site.hours || 'Mo-Fr 08:30-18:00',
      },
    };
  } else if (type === 'blog') {
    schema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description,
      image: absImage,
      mainEntityOfPage: canonical,
      publisher: {
        '@type': 'Organization',
        name: siteName,
      },
    };
  } else if (type === 'location') {
    const graph = [
      {
        '@type': 'MedicalWebPage',
        name: title,
        url: canonical,
        description,
        primaryImageOfPage: absImage,
        about: {
          '@type': 'MedicalClinic',
          name: `${siteName}${location ? ` - ${location}` : ''}`,
          telephone: phone,
        },
      },
    ];
    if (Array.isArray(faqs) && faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs
          .filter((f) => f.q && f.a)
          .map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
      });
    }
    schema = { '@context': 'https://schema.org', '@graph': graph };
  } else {
    schema = {
      '@context': 'https://schema.org',
      '@type': 'MedicalWebPage',
      name: title,
      url: canonical,
      description,
    };
  }

  if (type !== 'location' && Array.isArray(faqs) && faqs.some((f) => f.q && f.a)) {
    const cleanMain = { ...schema };
    delete cleanMain['@context'];
    schema = {
      '@context': 'https://schema.org',
      '@graph': [
        cleanMain,
        {
          '@type': 'FAQPage',
          mainEntity: faqs
            .filter((f) => f.q && f.a)
            .map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
        },
      ],
    };
  }

  return {
    canonical,
    keywords,
    schemaJson: JSON.stringify(schema, null, 2),
  };
}
