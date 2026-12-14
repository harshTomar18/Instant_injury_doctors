import { asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import {
  createDoctorInquiry,
  deleteDoctorInquiry,
  exportDoctorInquiriesCsv,
  listDoctorInquiries,
  updateDoctorInquiry,
} from './doctorInquiry.service.js';

export const createPublicInquiryController = asyncHandler(async (req, res) => {
  const created = await createDoctorInquiry(req.body);
  return sendSuccess(res, { status: 201, message: 'Inquiry submitted successfully', data: created });
});

export const listAdminInquiriesController = asyncHandler(async (req, res) => {
  const { items, pagination } = await listDoctorInquiries(req.query);
  return sendSuccess(res, { data: items, pagination });
});

export const updateAdminInquiryController = asyncHandler(async (req, res) => {
  const updated = await updateDoctorInquiry(req.params.id, req.body);
  return sendSuccess(res, { message: 'Inquiry updated', data: updated });
});

export const deleteAdminInquiryController = asyncHandler(async (req, res) => {
  await deleteDoctorInquiry(req.params.id);
  return sendSuccess(res, { message: 'Inquiry deleted' });
});

export const exportInquiriesCsvController = asyncHandler(async (req, res) => {
  const csv = await exportDoctorInquiriesCsv(req.query);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="doctor-inquiries.csv"');
  return res.status(200).send(csv);
});
