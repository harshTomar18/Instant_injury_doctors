import bcrypt from 'bcryptjs';
import { env } from '../../config/env.js';
import { issueCsrfToken } from '../../middleware/csrf.middleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { User } from './user.model.js';
import {
  changeAdminPassword,
  loginAdmin,
  logoutAdmin,
  refreshAdminSession,
} from './auth.service.js';

function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie('iid_access', accessToken, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'lax',
    path: '/',
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('iid_refresh', refreshToken, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'lax',
    path: '/api/admin/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  issueCsrfToken(res);
}

export const loginController = asyncHandler(async (req, res) => {
  const { accessToken, refreshToken, user } = await loginAdmin({
    email: req.body.email,
    password: req.body.password,
    ip: req.ip,
  });

  setAuthCookies(res, accessToken, refreshToken);
  return sendSuccess(res, {
    message: 'Login successful',
    data: { user, accessToken },
  });
});

export const refreshController = asyncHandler(async (req, res) => {
  const token = req.cookies?.iid_refresh || req.body?.refreshToken;
  const { accessToken, refreshToken } = await refreshAdminSession(token);
  setAuthCookies(res, accessToken, refreshToken);
  return sendSuccess(res, { message: 'Session refreshed', data: { accessToken } });
});

export const logoutController = asyncHandler(async (req, res) => {
  await logoutAdmin(req.user?._id);
  res.clearCookie('iid_access', { path: '/' });
  res.clearCookie('iid_refresh', { path: '/api/admin/auth' });
  res.clearCookie('iid_csrf', { path: '/' });
  return sendSuccess(res, { message: 'Logged out successfully' });
});

export const profileController = asyncHandler(async (req, res) => {
  const csrfToken = issueCsrfToken(res);
  return sendSuccess(res, {
    data: { user: req.user, csrfToken },
  });
});

export const changePasswordController = asyncHandler(async (req, res) => {
  await changeAdminPassword(req.user._id, req.body);
  return sendSuccess(res, { message: 'Password updated successfully' });
});

export const listUsersController = asyncHandler(async (_req, res) => {
  const users = await User.find().select('-passwordHash -refreshTokenHash').sort({ createdAt: -1 });
  return sendSuccess(res, { data: users });
});

export const createUserController = asyncHandler(async (req, res) => {
  const exists = await User.findOne({ email: req.body.email.toLowerCase() });
  if (exists) throw new AppError('Email already registered', 409);
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const user = await User.create({
    name: req.body.name,
    email: req.body.email.toLowerCase(),
    passwordHash,
    role: req.body.role,
  });
  return sendSuccess(res, {
    status: 201,
    message: 'User created',
    data: { id: user._id, name: user.name, email: user.email, role: user.role, isActive: user.isActive },
  });
});

export const updateUserController = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).select('-passwordHash -refreshTokenHash');
  if (!user) throw new AppError('User not found', 404);
  return sendSuccess(res, { message: 'User updated', data: user });
});
