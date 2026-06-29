import { Redis } from '@upstash/redis';
import { env } from 'process';

const redis = new Redis({
  url: env.UPSTASH_REDIS_REST_URL || 'https://dummy-url.upstash.io',
  token: env.UPSTASH_REDIS_REST_TOKEN || 'dummy_token',
});

/**
 * Store a response in the cache.
 * key = hash of userId+prompt (simple string for now)
 */
export async function setCache(key: string, value: string, ttlSec = 300) {
  await redis.set(key, value, { ex: ttlSec });
}

/**
 * Retrieve a cached response.
 */
export async function getCache(key: string): Promise<string | null> {
  const result = await redis.get<string>(key);
  return result ?? null;
}
