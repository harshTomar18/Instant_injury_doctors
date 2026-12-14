import { Router } from 'express';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { Appointment } from '../appointments/appointment.model.js';
import { Blog } from '../blogs/blog.model.js';
import { DoctorInquiry } from '../doctor-inquiries/doctorInquiry.model.js';
import { Faq } from '../faqs/faq.model.js';
import { LocationPage } from '../location-pages/locationPage.model.js';
import { Media } from '../media/media.model.js';
import { Provider } from '../providers/provider.model.js';

const router = Router();
router.use(authenticateAdmin);

router.get(
  '/',
  requirePermission('dashboard:read'),
  asyncHandler(async (_req, res) => {
    const [
      providersTotal,
      providersActive,
      appointmentsTotal,
      appointmentsPending,
      inquiriesPending,
      blogsPublished,
      locationsPublished,
      faqsTotal,
      mediaTotal,
      recentAppointments,
    ] = await Promise.all([
      Provider.countDocuments(),
      Provider.countDocuments({ isActive: true }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'pending' }),
      DoctorInquiry.countDocuments({ status: 'pending', isArchived: false }),
      Blog.countDocuments({ status: 'published' }),
      LocationPage.countDocuments({ status: 'published', isActive: true }),
      Faq.countDocuments({ isActive: true }),
      Media.countDocuments(),
      Appointment.find().sort({ createdAt: -1 }).limit(6).select('patientName caseType status phone createdAt').lean(),
    ]);

    return sendSuccess(res, {
      data: {
        stats: {
          providersTotal,
          providersActive,
          appointmentsTotal,
          appointmentsPending,
          inquiriesPending,
          blogsPublished,
          locationsPublished,
          faqsTotal,
          mediaTotal,
        },
        recentAppointments,
      },
    });
  })
);

export default router;
