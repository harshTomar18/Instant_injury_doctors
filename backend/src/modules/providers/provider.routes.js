import { Router } from 'express';
import multer from 'multer';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import {
  createProviderController,
  deleteProviderController,
  exportProvidersCsvController,
  getPublicProviderController,
  importProvidersCsvController,
  listAdminProvidersController,
  listPublicProvidersController,
  toggleProviderController,
  updateProviderController,
} from './provider.controller.js';
import { providerBodySchema, providerUpdateSchema } from './provider.validator.js';

const csvUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const publicProviderRoutes = Router();
publicProviderRoutes.get('/', listPublicProvidersController);
publicProviderRoutes.get('/:slug', getPublicProviderController);

export const adminProviderRoutes = Router();
adminProviderRoutes.use(authenticateAdmin);
adminProviderRoutes.get('/', requirePermission('providers:read'), listAdminProvidersController);
adminProviderRoutes.get('/export', requirePermission('providers:export'), exportProvidersCsvController);
adminProviderRoutes.post(
  '/import',
  requirePermission('providers:import'),
  csvUpload.single('file'),
  importProvidersCsvController
);
adminProviderRoutes.post('/', requirePermission('providers:write'), validateBody(providerBodySchema), createProviderController);
adminProviderRoutes.patch('/:id', requirePermission('providers:write'), validateBody(providerUpdateSchema), updateProviderController);
adminProviderRoutes.patch('/:id/toggle/:field', requirePermission('providers:write'), toggleProviderController);
adminProviderRoutes.delete('/:id', requirePermission('providers:write'), deleteProviderController);
