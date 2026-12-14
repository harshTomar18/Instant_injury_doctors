import { Router } from 'express';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { authLoginLimiter } from '../../middleware/rateLimit.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import {
  changePasswordController,
  createUserController,
  listUsersController,
  loginController,
  logoutController,
  profileController,
  refreshController,
  updateUserController,
} from './auth.controller.js';
import {
  changePasswordSchema,
  createUserSchema,
  loginSchema,
  updateUserSchema,
} from './auth.validator.js';

const router = Router();

router.post('/auth/login', authLoginLimiter, validateBody(loginSchema), loginController);
router.post('/auth/refresh', refreshController);
router.post('/auth/logout', authenticateAdmin, logoutController);
router.get('/profile', authenticateAdmin, profileController);
router.post('/auth/change-password', authenticateAdmin, validateBody(changePasswordSchema), changePasswordController);

router.get('/users', authenticateAdmin, requireRole('super_admin'), listUsersController);
router.post('/users', authenticateAdmin, requireRole('super_admin'), validateBody(createUserSchema), createUserController);
router.patch('/users/:id', authenticateAdmin, requireRole('super_admin'), validateBody(updateUserSchema), updateUserController);

export default router;
