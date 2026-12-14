import { logger } from '../utils/logger.js';
import { Blog } from '../modules/blogs/blog.model.js';

export async function publishDueScheduledBlogs() {
  const now = new Date();
  const res = await Blog.updateMany(
    { status: 'scheduled', scheduledAt: { $lte: now } },
    { $set: { status: 'published', publishedAt: now } }
  );
  if (res.modifiedCount > 0) {
    logger.info('Published scheduled blog posts', { count: res.modifiedCount });
  }
  return res.modifiedCount;
}

export function startScheduledPublisher() {
  const timer = setInterval(() => {
    publishDueScheduledBlogs().catch((err) =>
      logger.error('Scheduled publisher error', { error: err.message })
    );
  }, 60 * 1000);
  timer.unref();
  return timer;
}
