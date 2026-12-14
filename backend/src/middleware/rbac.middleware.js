import { AppError } from '../utils/apiResponse.js';

const ROLE_PERMISSIONS = {
  super_admin: ['*'],
  admin: [
    'dashboard:read',
    'providers:read', 'providers:write', 'providers:export', 'providers:import',
    'appointments:read', 'appointments:write', 'appointments:export',
    'inquiries:read', 'inquiries:write', 'inquiries:export',
    'blogs:read', 'blogs:write',
    'categories:read', 'categories:write',
    'locations:read', 'locations:write',
    'faqs:read', 'faqs:write', 'faqs:export',
    'master:read', 'master:write',
    'page_content:read', 'page_content:write',
    'media:read', 'media:write',
    'sitemap:read',
    'redirects:read',
  ],
  editor: [
    'dashboard:read',
    'blogs:read', 'blogs:write',
    'categories:read',
    'page_content:read', 'page_content:write',
    'faqs:read',
    'media:read', 'media:write',
  ],
};

export function hasPermission(role, permission) {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes('*') || perms.includes(permission);
}

export function requirePermission(permission) {
  return (req, _res, next) => {
    if (!req.user) return next(new AppError('Authentication required', 401));
    if (!hasPermission(req.user.role, permission)) {
      return next(new AppError('Insufficient permissions for this action', 403));
    }
    return next();
  };
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(new AppError('Authentication required', 401));
    if (!roles.includes(req.user.role)) {
      return next(new AppError('Insufficient role privileges', 403));
    }
    return next();
  };
}
