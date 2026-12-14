import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { verifyCsrf } from './middleware/csrf.middleware.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { globalApiLimiter } from './middleware/rateLimit.middleware.js';
import { redirectExecutionMiddleware } from './middleware/redirect.middleware.js';
import { ssrSeoMiddleware } from './middleware/ssrSeo.middleware.js';
import { adminAppointmentRoutes, publicAppointmentRoutes } from './modules/appointments/appointment.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import { adminBlogRoutes, publicBlogRoutes } from './modules/blogs/blog.routes.js';
import { adminCategoryRoutes, publicCategoryRoutes } from './modules/categories/category.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import { adminInquiryRoutes, publicInquiryRoutes } from './modules/doctor-inquiries/doctorInquiry.routes.js';
import { adminFaqRoutes, publicFaqRoutes } from './modules/faqs/faq.routes.js';
import { adminLocationRoutes, publicLocationRoutes } from './modules/location-pages/locationPage.routes.js';
import { adminMasterRoutes, publicMasterRoutes } from './modules/master/master.routes.js';
import { adminMediaRoutes } from './modules/media/media.routes.js';
import { adminPageContentRoutes, publicPageContentRoutes } from './modules/page-content/pageContent.routes.js';
import { adminProviderRoutes, publicProviderRoutes } from './modules/providers/provider.routes.js';
import { adminRedirectRoutes, publicRedirectRoutes } from './modules/redirects/redirect.routes.js';
import { adminSeoRoutes, publicSeoRoutes } from './modules/seo/seo.routes.js';
import { adminSettingsRoutes, publicSettingsRoutes } from './modules/settings/settings.routes.js';
import { adminSitemapRoutes, sitemapRoutes } from './modules/sitemap/sitemap.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../../dist');

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", 'https://translate.google.com', 'https://translate.googleapis.com', 'https://translate-pa.googleapis.com'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://www.gstatic.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:', 'http:'],
          connectSrc: ["'self'", 'https://translate.googleapis.com', 'https://translate-pa.googleapis.com'],
          frameSrc: ["'self'", 'https://translate.google.com'],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'self'"],
        },
      },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || env.allowedOrigins.includes(origin)) return cb(null, true);
        return cb(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());
  if (!env.isTest) {
    app.use(morgan('combined'));
  }

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ success: true, status: 'ok', env: env.NODE_ENV, ts: new Date().toISOString() });
  });

  // Rate limit + CSRF for APIs
  app.use('/api', globalApiLimiter);
  app.use('/api/admin', verifyCsrf);

  // Static uploads with safe headers
  app.use(
    '/uploads',
    express.static(env.uploadPath, {
      maxAge: '7d',
      setHeaders(res) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // Public APIs
  app.use('/api/providers', publicProviderRoutes);
  app.use('/api/appointments', publicAppointmentRoutes);
  app.use('/api/doctor-inquiries', publicInquiryRoutes);
  app.use('/api/blogs', publicBlogRoutes);
  app.use('/api/categories', publicCategoryRoutes);
  app.use('/api/location-pages', publicLocationRoutes);
  app.use('/api/faqs', publicFaqRoutes);
  app.use('/api/master', publicMasterRoutes);
  app.use('/api/page-content', publicPageContentRoutes);
  app.use('/api/redirects', publicRedirectRoutes);
  app.use('/api/seo', publicSeoRoutes);
  app.use('/api/settings', publicSettingsRoutes);

  // Admin APIs
  app.use('/api/admin', authRoutes);
  app.use('/api/admin/dashboard', dashboardRoutes);
  app.use('/api/admin/providers', adminProviderRoutes);
  app.use('/api/admin/appointments', adminAppointmentRoutes);
  app.use('/api/admin/doctor-inquiries', adminInquiryRoutes);
  app.use('/api/admin/blogs', adminBlogRoutes);
  app.use('/api/admin/categories', adminCategoryRoutes);
  app.use('/api/admin/location-pages', adminLocationRoutes);
  app.use('/api/admin/faqs', adminFaqRoutes);
  app.use('/api/admin/master', adminMasterRoutes);
  app.use('/api/admin/page-content', adminPageContentRoutes);
  app.use('/api/admin/redirects', adminRedirectRoutes);
  app.use('/api/admin/seo', adminSeoRoutes);
  app.use('/api/admin', adminMediaRoutes);
  app.use('/api/admin/settings', adminSettingsRoutes);
  app.use('/api/admin/sitemap', adminSitemapRoutes);

  // Dynamic XML Sitemaps, XSL & llms.txt
  app.use('/', sitemapRoutes);

  // Execute 301/302 Redirects before SSR SEO / Static
  app.use(redirectExecutionMiddleware);

  // Production static + SSR SEO injection
  app.use(express.static(DIST_DIR, { index: false, maxAge: '30d' }));
  app.use(ssrSeoMiddleware);

  app.use('/api', notFoundHandler);
  app.use(errorHandler);

  return app;
}
