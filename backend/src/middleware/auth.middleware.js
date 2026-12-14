import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError, asyncHandler } from '../utils/apiResponse.js';
import { User } from '../modules/auth/user.model.js';

export const authenticateAdmin = asyncHandler(async (req, _res, next) => {
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7).trim()
    : null;
  const token = req.cookies?.iid_access || bearer;

  if (!token) {
    return next(new AppError('Authentication required', 401));
  }

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    return next(new AppError('Invalid or expired session', 401));
  }

  const user = await User.findById(payload.sub).select('-passwordHash -refreshTokenHash');
  if (!user || !user.isActive) {
    return next(new AppError('Account unavailable', 401));
  }

  req.user = user;
  return next();
});
