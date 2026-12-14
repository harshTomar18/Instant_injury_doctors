import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.MONGODB_URI, {
    autoIndex: !env.isProd,
  });
  logger.info('MongoDB connected');
}

export async function disconnectDB() {
  await mongoose.connection.close();
  logger.info('MongoDB disconnected');
}
