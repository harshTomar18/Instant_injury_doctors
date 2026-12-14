import { Router } from 'express';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { publicLeadLimiter } from '../../middleware/rateLimit.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import {
  createPublicAppointmentController,
  exportAppointmentsCsvController,
  listAdminAppointmentsController,
  updateAdminAppointmentController,
} from './appointment.controller.js';
import { createAppointmentSchema, updateAppointmentSchema } from './appointment.validator.js';

export const publicAppointmentRoutes = Router();
publicAppointmentRoutes.post(
  '/',
  publicLeadLimiter,
  validateBody(createAppointmentSchema),
  createPublicAppointmentController
);

export const adminAppointmentRoutes = Router();
adminAppointmentRoutes.use(authenticateAdmin);
adminAppointmentRoutes.get('/', requirePermission('appointments:read'), listAdminAppointmentsController);
adminAppointmentRoutes.get('/export', requirePermission('appointments:export'), exportAppointmentsCsvController);
adminAppointmentRoutes.patch(
  '/:id',
  requirePermission('appointments:write'),
  validateBody(updateAppointmentSchema),
  updateAdminAppointmentController
);
