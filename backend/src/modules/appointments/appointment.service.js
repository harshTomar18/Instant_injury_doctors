import { env } from '../../config/env.js';
import { sendMailAsync } from '../../config/mailer.js';
import { AppError } from '../../utils/apiResponse.js';
import { toCsv } from '../../utils/csv.js';
import { Appointment } from './appointment.model.js';

export async function createAppointment(payload) {
  const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
  const duplicate = await Appointment.findOne({
    email: payload.email.toLowerCase(),
    phone: payload.phone,
    providerName: payload.providerName || '',
    status: { $ne: 'cancelled' },
    createdAt: { $gte: fifteenMinsAgo },
  }).lean();

  if (duplicate) {
    throw new AppError(
      'A matching appointment request was already submitted recently. Our team will reach out shortly.',
      409
    );
  }

  const doc = await Appointment.create({
    ...payload,
    providerId: payload.providerId || null,
    status: 'pending',
    history: [{ status: 'pending', note: 'Submitted online' }],
  });

  sendMailAsync({
    to: env.notifyList,
    subject: `New Appointment Request: ${doc.patientName} (${doc.caseType})`,
    text: `Patient: ${doc.patientName}\nPhone: ${doc.phone}\nEmail: ${doc.email}\nZIP: ${doc.zipCode}\nCase Type: ${doc.caseType}\nProvider: ${doc.providerName || 'Any'}`,
  });

  return {
    id: doc._id,
    patientName: doc.patientName,
    caseType: doc.caseType,
    status: doc.status,
    createdAt: doc.createdAt,
  };
}

export async function listAppointments(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(query.limit, 10) || 25));
  const filter = {};

  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.providerId) filter.providerId = query.providerId;
  if (query.caseType && query.caseType !== 'all') filter.caseType = query.caseType;
  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to) filter.createdAt.$lte = new Date(query.to);
  }
  if (query.search) {
    const rx = { $regex: String(query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    filter.$or = [{ patientName: rx }, { email: rx }, { phone: rx }, { providerName: rx }];
  }

  const [items, total] = await Promise.all([
    Appointment.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Appointment.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
}

export async function updateAppointment(id, payload, adminUser) {
  const doc = await Appointment.findById(id);
  if (!doc) throw new AppError('Appointment not found', 404);

  const nextStatus = payload.status || doc.status;
  const statusChanged = nextStatus !== doc.status;

  if (statusChanged) {
    doc.status = nextStatus;
    doc.history.push({
      status: nextStatus,
      note: payload.note || `Status changed to ${nextStatus}`,
      changedBy: adminUser?._id || null,
    });
  }
  if (payload.internalNotes !== undefined) {
    doc.internalNotes = payload.internalNotes;
  }

  await doc.save();
  return doc;
}

export async function exportAppointmentsCsv(query = {}) {
  const { items } = await listAppointments({ ...query, limit: 200, page: 1 });
  const headers = [
    { key: 'patientName', label: 'patientName' },
    { key: 'role', label: 'role' },
    { key: 'phone', label: 'phone' },
    { key: 'email', label: 'email' },
    { key: 'zipCode', label: 'zipCode' },
    { key: 'accidentDate', label: 'accidentDate' },
    { key: 'caseType', label: 'caseType' },
    { key: 'providerName', label: 'providerName' },
    { key: 'status', label: 'status' },
    { key: 'createdAt', label: 'createdAt', value: (r) => new Date(r.createdAt).toISOString() },
  ];
  return toCsv(headers, items);
}
