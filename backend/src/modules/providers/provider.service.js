import { AppError } from '../../utils/apiResponse.js';
import { parseArrayField, parseBooleanField, parseCsv, toCsv } from '../../utils/csv.js';
import { slugify } from '../../utils/slugify.js';
import { Provider } from './provider.model.js';

async function ensureUniqueSlug(base, excludeId = null) {
  let candidate = slugify(base) || `provider-${Date.now()}`;
  let suffix = 1;
  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Provider.exists(query);
    if (!exists) return candidate;
    candidate = `${slugify(base)}-${suffix++}`;
  }
}

export async function listProviders(query = {}, { includeInactive = false } = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(query.limit, 10) || 24));
  const filter = {};

  if (!includeInactive) {
    filter.isActive = true;
  } else if (query.isActive !== undefined && query.isActive !== '') {
    filter.isActive = query.isActive === 'true' || query.isActive === true;
  }

  if (query.featured === 'true') filter.featured = true;
  if (query.verified === 'true') filter.verified = true;

  if (query.specialty && query.specialty !== 'All') {
    filter.specialty = { $regex: query.specialty.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }
  if (query.borough && query.borough !== 'All') {
    filter.borough = { $regex: `^${query.borough.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' };
  }
  if (query.search) {
    const rx = { $regex: String(query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    filter.$or = [{ name: rx }, { specialty: rx }, { borough: rx }, { city: rx }];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    rating: { rating: -1, reviews: -1 },
    name: { name: 1 },
    featured: { featured: -1, rating: -1 },
  };
  const sort = sortMap[query.sort] || { featured: -1, createdAt: 1 };

  const [items, total] = await Promise.all([
    Provider.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Provider.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getProviderBySlug(slug) {
  const doc = await Provider.findOne({ slug: slug.toLowerCase(), isActive: true }).lean();
  if (!doc) throw new AppError('Provider not found', 404);
  return doc;
}

export async function createProvider(payload) {
  const slug = await ensureUniqueSlug(payload.slug || payload.name);
  return Provider.create({ ...payload, slug });
}

export async function updateProvider(id, payload) {
  const doc = await Provider.findById(id);
  if (!doc) throw new AppError('Provider not found', 404);
  if (payload.slug && payload.slug !== doc.slug) {
    payload.slug = await ensureUniqueSlug(payload.slug, doc._id);
  }
  Object.assign(doc, payload);
  await doc.save();
  return doc;
}

export async function deleteProvider(id) {
  const doc = await Provider.findByIdAndDelete(id);
  if (!doc) throw new AppError('Provider not found', 404);
  return doc;
}

export async function toggleProviderFlag(id, field) {
  if (!['featured', 'verified', 'isActive'].includes(field)) {
    throw new AppError('Invalid toggle field', 400);
  }
  const doc = await Provider.findById(id);
  if (!doc) throw new AppError('Provider not found', 404);
  doc[field] = !doc[field];
  await doc.save();
  return doc;
}

export async function exportProvidersCsv(query = {}) {
  const { items } = await listProviders({ ...query, limit: 200, page: 1 }, { includeInactive: true });
  const headers = [
    { key: 'name', label: 'name' },
    { key: 'slug', label: 'slug' },
    { key: 'specialty', label: 'specialty' },
    { key: 'borough', label: 'borough' },
    { key: 'city', label: 'city' },
    { key: 'state', label: 'state' },
    { key: 'rating', label: 'rating' },
    { key: 'reviews', label: 'reviews' },
    { key: 'badges', label: 'badges', value: (r) => (r.badges || []).join('; ') },
    { key: 'image', label: 'image' },
    { key: 'featured', label: 'featured' },
    { key: 'verified', label: 'verified' },
    { key: 'isActive', label: 'isActive' },
  ];
  return toCsv(headers, items);
}

export async function importProvidersCsv(csvBuffer) {
  const rows = parseCsv(csvBuffer.toString('utf8'));
  const report = { created: 0, updated: 0, skipped: 0, errors: [] };
  const seenSlugs = new Set();

  for (const row of rows) {
    try {
      const name = String(row.name || '').trim();
      const specialty = String(row.specialty || '').trim();
      if (!name || !specialty) {
        report.skipped++;
        report.errors.push({ row: row._rowNumber, message: 'Missing required name or specialty' });
        continue;
      }

      const rawSlug = slugify(row.slug || name);
      if (seenSlugs.has(rawSlug)) {
        report.skipped++;
        report.errors.push({ row: row._rowNumber, message: `Duplicate slug in CSV: ${rawSlug}` });
        continue;
      }
      seenSlugs.add(rawSlug);

      const ratingNum = row.rating !== '' && row.rating !== undefined ? Number(row.rating) : 4.8;
      const reviewsNum = row.reviews !== '' && row.reviews !== undefined ? parseInt(row.reviews, 10) : 0;
      if (Number.isNaN(ratingNum) || ratingNum < 0 || ratingNum > 5) {
        report.skipped++;
        report.errors.push({ row: row._rowNumber, message: 'Invalid rating (must be 0-5)' });
        continue;
      }

      const docData = {
        name,
        slug: rawSlug,
        specialty,
        borough: String(row.borough || '').trim(),
        city: String(row.city || '').trim(),
        state: String(row.state || 'NY').trim(),
        rating: ratingNum,
        reviews: Number.isNaN(reviewsNum) ? 0 : Math.max(0, reviewsNum),
        badges: parseArrayField(row.badges),
        image: String(row.image || '/assets/providers/dummyimg.jpg').trim(),
        featured: parseBooleanField(row.featured, false),
        verified: parseBooleanField(row.verified, true),
        isActive: parseBooleanField(row.isActive, true),
      };

      const existing = await Provider.findOne({ slug: rawSlug });
      if (existing) {
        Object.assign(existing, docData);
        await existing.save();
        report.updated++;
      } else {
        await Provider.create(docData);
        report.created++;
      }
    } catch (err) {
      report.skipped++;
      report.errors.push({ row: row._rowNumber, message: err.message });
    }
  }
  return report;
}
