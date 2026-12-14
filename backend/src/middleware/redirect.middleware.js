import { RedirectRule } from '../modules/redirects/redirect.model.js';

export async function redirectExecutionMiddleware(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/') || req.path.startsWith('/assets/')) {
    return next();
  }

  let normalized = req.path.toLowerCase();
  if (normalized.length > 1 && !normalized.endsWith('/')) normalized = `${normalized}/`;

  try {
    const rule = await RedirectRule.findOne({ sourceUrl: normalized, isActive: true })
      .select('destinationUrl type')
      .lean();
    if (rule && rule.destinationUrl.startsWith('/')) {
      return res.redirect(rule.type || 301, rule.destinationUrl);
    }
  } catch {
    // Non-fatal if DB unavailable during startup
  }
  return next();
}
