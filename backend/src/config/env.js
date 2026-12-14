import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5150),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(8).optional(),
  APP_URL: z.string().url().default('http://localhost:5175'),
  FRONTEND_URL: z.string().url().default('http://localhost:5175'),
  BACKEND_URL: z.string().url().default('http://localhost:5150'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASSWORD: z.string().optional().default(''),
  SMTP_FROM: z.string().default('Instant Injury Doctors <no-reply@localhost>'),
  NOTIFY_EMAILS: z.string().optional().default(''),
  UPLOAD_DIR: z.string().default('uploads'),
  MAX_FILE_SIZE: z.coerce.number().int().positive().default(5 * 1024 * 1024),
  RATE_LIMIT_WINDOW: z.coerce.number().int().positive().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(200),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
  throw new Error(`Invalid environment configuration: ${issues}`);
}

const data = parsed.data;

if (data.NODE_ENV === 'production') {
  if (/dev_|change_in_production|replace-with/i.test(data.JWT_SECRET)) {
    throw new Error('Production startup aborted: insecure JWT_SECRET');
  }
  if (/dev_|change_in_production|replace-with/i.test(data.JWT_REFRESH_SECRET)) {
    throw new Error('Production startup aborted: insecure JWT_REFRESH_SECRET');
  }
}

export const env = Object.freeze({
  ...data,
  isProd: data.NODE_ENV === 'production',
  isTest: data.NODE_ENV === 'test',
  notifyList: data.NOTIFY_EMAILS.split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  allowedOrigins: [...new Set([data.APP_URL, data.FRONTEND_URL, data.BACKEND_URL])],
  uploadPath: path.resolve(__dirname, '../../', data.UPLOAD_DIR),
});
