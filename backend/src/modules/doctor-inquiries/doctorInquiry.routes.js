import { Router } from 'express';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { publicLeadLimiter } from '../../middleware/rateLimit.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import {
  createPublicInquiryController,
  deleteAdminInquiryController,
  exportInquiriesCsvController,
  listAdminInquiriesController,
  updateAdminInquiryController,
} from './doctorInquiry.controller.js';
import { createDoctorInquirySchema, updateDoctorInquirySchema } from './doctorInquiry.validator.js';

export const publicInquiryRoutes = Router();
publicInquiryRoutes.post(
  '/',
  publicLeadLimiter,
  validateBody(createDoctorInquirySchema),
  createPublicInquiryController
);

export const adminInquiryRoutes = Router();
adminInquiryRoutes.use(authenticateAdmin);
adminInquiryRoutes.get('/', requirePermission('inquiries:read'), listAdminInquiriesController);
adminInquiryRoutes.get('/export', requirePermission('inquiries:export'), exportInquiriesCsvController);
adminInquiryRoutes.patch(
  '/:id',
  requirePermission('inquiries:write'),
  validateBody(updateDoctorInquirySchema),
  updateAdminInquiryController
);
adminInquiryRoutes.delete('/:id', requirePermission('inquiries:write'), deleteAdminInquiryController);
