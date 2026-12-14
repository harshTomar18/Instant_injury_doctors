import { asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import {
  createAppointment,
  exportAppointmentsCsv,
  listAppointments,
  updateAppointment,
} from './appointment.service.js';

export const createPublicAppointmentController = asyncHandler(async (req, res) => {
  const created = await createAppointment(req.body);
  return sendSuccess(res, {
    status: 201,
    message: 'Appointment request submitted successfully',
    data: created,
  });
});

export const listAdminAppointmentsController = asyncHandler(async (req, res) => {
  const { items, pagination } = await listAppointments(req.query);
  return sendSuccess(res, { data: items, pagination });
});

export const updateAdminAppointmentController = asyncHandler(async (req, res) => {
  const updated = await updateAppointment(req.params.id, req.body, req.user);
  return sendSuccess(res, { message: 'Appointment updated', data: updated });
});

export const exportAppointmentsCsvController = asyncHandler(async (req, res) => {
  const csv = await exportAppointmentsCsv(req.query);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="appointments.csv"');
  return res.status(200).send(csv);
});
