import { Redis } from '@upstash/redis';

// Use a dummy string if not in environment to prevent build errors
const redisUrl = process.env.UPSTASH_REDIS_REST_URL || 'https://dummy-url.upstash.io';
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || 'dummy_token';

const isDummy = redisUrl.includes('dummy-url');

// Create a mock Redis client for development if no real credentials exist
const mockRedis = {
  get: async () => null,
  setex: async () => 'OK',
  set: async () => 'OK',
  del: async () => 1,
} as any;

export const redis = isDummy
  ? mockRedis
  : new Redis({
      url: redisUrl,
      token: redisToken,
    });
