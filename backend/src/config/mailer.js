import nodemailer from 'nodemailer';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

let transporter = null;

if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASSWORD,
    },
  });
}

export function sendMailAsync({ to, subject, html, text }) {
  const recipients = Array.isArray(to) ? to : [to].filter(Boolean);
  if (!transporter || recipients.length === 0) {
    logger.info('Email notification skipped (SMTP not configured or no recipients)', { subject });
    return;
  }

  setImmediate(async () => {
    try {
      await transporter.sendMail({
        from: env.SMTP_FROM,
        to: recipients.join(', '),
        subject,
        text,
        html,
      });
    } catch (err) {
      logger.error('Async email delivery failed', { subject, error: err.message });
    }
  });
}
