import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from '../utils/apiResponse.js';

const CSRF_COOKIE = 'iid_csrf';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function issueCsrfToken(res) {
  const token = crypto.randomBytes(24).toString('hex');
  res.cookie(CSRF_COOKIE, token, {
    httpOnly: false,
    secure: env.COOKIE_SECURE,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  return token;
}

export function verifyCsrf(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  // Only enforce CSRF on cookie-authenticated requests (skip if Bearer header used in API tests)
  const hasCookieAuth = Boolean(req.cookies?.iid_access || req.cookies?.iid_refresh);
  if (!hasCookieAuth) return next();

  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.headers['x-csrf-token'];
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(new AppError('Invalid or missing CSRF token', 403));
  }
  return next();
}
