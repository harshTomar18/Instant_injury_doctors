import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(res, { status: 404, message: 'Resource not found' });
}

export function errorHandler(err, req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.isOperational ? err.message : 'Internal server error';
  let errors = err.errors;

  if (err.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors || {}).map((e) => e.message);
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'record';
    message = `Duplicate value for ${field}`;
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid identifier format';
  } else if (err.name === 'MulterError') {
    status = 400;
    message = err.message || 'File upload error';
  }

  if (status >= 500) {
    logger.error('Unhandled server error', {
      path: req.originalUrl,
      method: req.method,
      error: err.message,
      stack: env.isProd ? undefined : err.stack,
    });
  }

  return sendError(res, { status, message, errors });
}
