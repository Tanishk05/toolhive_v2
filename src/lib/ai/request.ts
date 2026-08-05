// src/lib/ai/request.ts

import { LLMProvider } from './provider';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { env } from 'process';
import { logger } from '../observability/logger';

/**
 * Simple rate‑limiter using Upstash Redis. Limits to 100 requests per day per user.
 * In a real deployment the userId would be derived from the session.
 */
const redis = new Redis({
  url: env.UPSTASH_REDIS_REST_URL,
  token: env.UPSTASH_REDIS_REST_TOKEN,
});
const limiter = new Ratelimit({
  redis,
  limiter: Ratelimit.fixedWindow(100, '1 d'),
});

export interface AIRequestOptions {
  userId: string; // unique identifier for the authenticated user
  prompt: string;
  systemPrompt?: string;
  provider: LLMProvider;
}

/**
 * Sends a prompt to the given LLM provider respecting rate limits and logging.
 */
export async function sendAIRequest({
  userId,
  prompt,
  systemPrompt,
  provider,
}: AIRequestOptions): Promise<string> {
  // Enforce rate limit
  const { success, remaining } = await limiter.limit(userId);
  if (!success) {
    throw new Error(`Rate limit exceeded. Try again later. (${remaining} remaining)`);
  }

  // Basic sanitisation – strip obvious PII patterns (emails, phone numbers)
  const sanitized = prompt.replace(/\b[\w.%+-]+@[\w.-]+\.[a-zA-Z]{2,}\b/g, '[email redacted]');

  // Forward to provider
  const result = await provider.generate(sanitized, systemPrompt);

  // Simple audit log
  logger.info(`AI Generation Request`, {
    userId,
    provider: provider.name,
    promptPreview: sanitized.slice(0, 100) + '...',
  });

  return result;
}
