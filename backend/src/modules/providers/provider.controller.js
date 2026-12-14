import { AppError, asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import {
  createProvider,
  deleteProvider,
  exportProvidersCsv,
  getProviderBySlug,
  importProvidersCsv,
  listProviders,
  toggleProviderFlag,
  updateProvider,
} from './provider.service.js';

export const listPublicProvidersController = asyncHandler(async (req, res) => {
  const { items, pagination } = await listProviders(req.query, { includeInactive: false });
  return sendSuccess(res, { data: items, pagination });
});

export const getPublicProviderController = asyncHandler(async (req, res) => {
  const provider = await getProviderBySlug(req.params.slug);
  return sendSuccess(res, { data: provider });
});

export const listAdminProvidersController = asyncHandler(async (req, res) => {
  const { items, pagination } = await listProviders(req.query, { includeInactive: true });
  return sendSuccess(res, { data: items, pagination });
});

export const createProviderController = asyncHandler(async (req, res) => {
  const provider = await createProvider(req.body);
  return sendSuccess(res, { status: 201, message: 'Provider created', data: provider });
});

export const updateProviderController = asyncHandler(async (req, res) => {
  const provider = await updateProvider(req.params.id, req.body);
  return sendSuccess(res, { message: 'Provider updated', data: provider });
});

export const deleteProviderController = asyncHandler(async (req, res) => {
  await deleteProvider(req.params.id);
  return sendSuccess(res, { message: 'Provider deleted' });
});

export const toggleProviderController = asyncHandler(async (req, res) => {
  const provider = await toggleProviderFlag(req.params.id, req.params.field);
  return sendSuccess(res, { message: 'Provider updated', data: provider });
});

export const exportProvidersCsvController = asyncHandler(async (req, res) => {
  const csv = await exportProvidersCsv(req.query);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="providers.csv"');
  return res.status(200).send(csv);
});

export const importProvidersCsvController = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) {
    throw new AppError('CSV file is required', 400);
  }
  const report = await importProvidersCsv(req.file.buffer);
  return sendSuccess(res, { message: 'CSV import processed', data: report });
});
