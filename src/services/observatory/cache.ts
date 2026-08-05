// src/services/observatory/cache.ts
// Redis-based caching layer for Observatory services using Upstash.

import { logger } from '@/lib/logger';

let redisClient: any = null;

async function getRedis() {
  if (redisClient) return redisClient;

  try {
    // Only import Upstash if credentials are available
    if (
      !process.env.UPSTASH_REDIS_REST_URL ||
      process.env.UPSTASH_REDIS_REST_URL === 'https://dummy-url.upstash.io'
    ) {
      return null;
    }

    const { Redis } = await import('@upstash/redis');
    redisClient = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
    });

    return redisClient;
  } catch {
    logger.warn('Redis unavailable — Observatory will skip caching');
    return null;
  }
}

/**
 * Get a value from Redis cache.
 * Returns null if cache miss, Redis unavailable, or deserialization fails.
 */
export async function getCache<T>(key: string): Promise<T | null> {
  try {
    const redis = await getRedis();
    if (!redis) return null;

    const raw = await redis.get(key);
    if (!raw) return null;

    // Upstash Redis auto-deserializes JSON
    return raw as T;
  } catch (error) {
    logger.debug('Cache miss or error', { key, error: String(error) });
    return null;
  }
}

/**
 * Set a value in Redis cache with TTL.
 * Silently fails if Redis is unavailable.
 */
export async function setCache<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
  try {
    const redis = await getRedis();
    if (!redis) return;

    await redis.set(key, JSON.stringify(value), { ex: ttlSeconds });
  } catch (error) {
    logger.debug('Cache set failed', { key, error: String(error) });
  }
}

/**
 * Invalidate a cache key.
 */
export async function invalidateCache(key: string): Promise<void> {
  try {
    const redis = await getRedis();
    if (!redis) return;

    await redis.del(key);
  } catch (error) {
    logger.debug('Cache invalidation failed', { key, error: String(error) });
  }
}
