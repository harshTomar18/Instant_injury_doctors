import { env } from '../config/env.js';

export const logger = {
  info(message, meta = {}) {
    if (!env.isTest) {
      console.log(JSON.stringify({ level: 'info', ts: new Date().toISOString(), message, ...meta }));
    }
  },
  warn(message, meta = {}) {
    if (!env.isTest) {
      console.warn(JSON.stringify({ level: 'warn', ts: new Date().toISOString(), message, ...meta }));
    }
  },
  error(message, meta = {}) {
    console.error(JSON.stringify({ level: 'error', ts: new Date().toISOString(), message, ...meta }));
  },
};
