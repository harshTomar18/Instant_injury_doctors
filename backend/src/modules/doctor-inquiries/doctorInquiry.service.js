import { env } from '../../config/env.js';
import { sendMailAsync } from '../../config/mailer.js';
import { AppError } from '../../utils/apiResponse.js';
import { toCsv } from '../../utils/csv.js';
import { DoctorInquiry } from './doctorInquiry.model.js';

export async function createDoctorInquiry(payload) {
  const doc = await DoctorInquiry.create(payload);

  sendMailAsync({
    to: env.notifyList,
    subject: `New Doctor Partner Inquiry: ${doc.fullName} (${doc.specialty})`,
    text: `Name: ${doc.fullName}\nEmail: ${doc.email}\nPhone: ${doc.phone}\nSpecialty: ${doc.specialty}\nPractice: ${doc.practiceName}`,
  });

  return { id: doc._id, fullName: doc.fullName, status: doc.status, createdAt: doc.createdAt };
}

export async function listDoctorInquiries(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(query.limit, 10) || 25));
  const filter = { isArchived: query.archived === 'true' };

  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.search) {
    const rx = { $regex: String(query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    filter.$or = [{ fullName: rx }, { email: rx }, { specialty: rx }, { practiceName: rx }];
  }

  const [items, total] = await Promise.all([
    DoctorInquiry.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    DoctorInquiry.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
}

export async function updateDoctorInquiry(id, payload) {
  const doc = await DoctorInquiry.findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true });
  if (!doc) throw new AppError('Doctor inquiry not found', 404);
  return doc;
}

export async function deleteDoctorInquiry(id) {
  const doc = await DoctorInquiry.findByIdAndDelete(id);
  if (!doc) throw new AppError('Doctor inquiry not found', 404);
  return doc;
}

export async function exportDoctorInquiriesCsv(query = {}) {
  const { items } = await listDoctorInquiries({ ...query, limit: 200, page: 1 });
  const headers = [
    { key: 'fullName', label: 'fullName' },
    { key: 'email', label: 'email' },
    { key: 'phone', label: 'phone' },
    { key: 'specialty', label: 'specialty' },
    { key: 'practiceName', label: 'practiceName' },
    { key: 'locations', label: 'locations', value: (r) => (r.locations || []).join('; ') },
    { key: 'status', label: 'status' },
    { key: 'createdAt', label: 'createdAt', value: (r) => new Date(r.createdAt).toISOString() },
  ];
  return toCsv(headers, items);
}
