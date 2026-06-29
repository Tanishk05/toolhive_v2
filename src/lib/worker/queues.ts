import { Queue, Worker } from 'bullmq';
import { env } from 'process';

export const redisConnection = {
  host: env.UPSTASH_REDIS_REST_URL?.split('://')[1]?.split(':')[0] || 'localhost',
  port: 6379,
  password: env.UPSTASH_REDIS_REST_TOKEN || '',
};

/**
 * Queue for async AI heavy computations.
 * Example jobs: computeProductivityScore, runSubscriptionOptimizer.
 */
export const aiQueue = new Queue('ai-tasks', {
  connection: redisConnection,
});

/**
 * Example worker – prints job data. Replace with real logic later.
 */
export const aiWorker = new Worker(
  'ai-tasks',
  async (job) => {
    console.log('[AI Worker] processing job', job.name, job.data);
    // placeholder – actual implementation will go in later steps
  },
  { connection: redisConnection }
);
