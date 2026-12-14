import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/apiResponse.js';
import { logger } from '../../utils/logger.js';
import { User } from './user.model.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const DUMMY_BCRYPT_HASH = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8h6lH1N9H8c9fB6fM0b7Y3O2L1W4eK';

function signAccessToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

function signRefreshToken(user) {
  return jwt.sign({ sub: user._id.toString(), jti: crypto.randomUUID() }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
}

export async function loginAdmin({ email, password, ip }) {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select(
    '+passwordHash +failedLoginAttempts +lockUntil'
  );

  // Generic error prevents user enumeration (dummy compare equalizes timing)
  if (!user || !user.isActive) {
    await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
    logger.warn('Failed admin login attempt', { email: normalizedEmail, ip });
    throw new AppError('Invalid email or password', 401);
  }

  if (user.isLocked()) {
    logger.warn('Locked account login attempt', { userId: user._id, ip });
    throw new AppError('Account temporarily locked due to failed attempts. Try again later.', 423);
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
    }
    await user.save();
    logger.warn('Invalid password login attempt', { userId: user._id, ip });
    throw new AppError('Invalid email or password', 401);
  }

  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lastLoginAt = new Date();

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
  await user.save();

  logger.info('Admin login succeeded', { userId: user._id, role: user.role, ip });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
      lastLoginAt: user.lastLoginAt,
    },
  };
}

export async function refreshAdminSession(refreshToken) {
  if (!refreshToken) throw new AppError('Refresh token required', 401);

  let payload;
  try {
    payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
  const user = await User.findById(payload.sub).select('+refreshTokenHash');
  if (!user || !user.isActive || user.refreshTokenHash !== hash) {
    throw new AppError('Session revoked or invalid', 401);
  }

  const newAccess = signAccessToken(user);
  const newRefresh = signRefreshToken(user);
  user.refreshTokenHash = crypto.createHash('sha256').update(newRefresh).digest('hex');
  await user.save();

  return { accessToken: newAccess, refreshToken: newRefresh };
}

export async function logoutAdmin(userId) {
  if (!userId) return;
  await User.findByIdAndUpdate(userId, { $set: { refreshTokenHash: null } });
  logger.info('Admin logged out', { userId });
}

export async function changeAdminPassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new AppError('User not found', 404);
  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) throw new AppError('Current password is incorrect', 400);

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.mustChangePassword = false;
  user.refreshTokenHash = null;
  await user.save();
}

export async function seedSuperAdminIfNeeded() {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) return null;
  const existing = await User.findOne({ role: 'super_admin' });
  if (existing) return null;

  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);
  const created = await User.create({
    name: 'Super Administrator',
    email: env.ADMIN_EMAIL.toLowerCase().trim(),
    passwordHash,
    role: 'super_admin',
    isActive: true,
    mustChangePassword: false,
  });
  logger.info('Initial Super Admin seeded', { email: created.email });
  return created;
}
