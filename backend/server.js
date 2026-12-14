import { createApp } from './src/app.js';
import { connectDB, disconnectDB } from './src/config/db.js';
import { env } from './src/config/env.js';
import { startScheduledPublisher } from './src/jobs/scheduledPublisher.js';
import { seedSuperAdminIfNeeded } from './src/modules/auth/auth.service.js';
import { logger } from './src/utils/logger.js';

let server;
let publisherTimer;

async function start() {
  await connectDB();
  await seedSuperAdminIfNeeded();
  publisherTimer = startScheduledPublisher();

  const app = createApp();
  server = app.listen(env.PORT, () => {
    logger.info(`Backend server running on ${env.BACKEND_URL}`, { port: env.PORT, env: env.NODE_ENV });
  });
}

async function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down gracefully...`);
  if (publisherTimer) clearInterval(publisherTimer);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch((err) => {
  logger.error('Failed to start server', { error: err.message });
  process.exit(1);
});
