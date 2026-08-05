// src/services/observatory/news.service.ts
// News intelligence service — fetches from internal MongoDB.

import { connectToDatabase } from '@/lib/db/mongoose';
import { NewsArticle } from '@/models/NewsArticle';
import type { IntelligenceArticle } from './observatory.types';
import { logger } from '@/lib/logger';
import { getCache, setCache } from './cache';

const CACHE_KEY = 'observatory:news';
const CACHE_TTL = 180; // 3 minutes

export class NewsService {
  static async getBreakingNews(limit = 15): Promise<IntelligenceArticle[]> {
    const cacheKey = `${CACHE_KEY}:${limit}`;
    const cached = await getCache<IntelligenceArticle[]>(cacheKey);
    if (cached) return cached;

    try {
      await connectToDatabase();

      const articles = await NewsArticle.find({ status: 'PUBLISHED' })
        .sort({ importance: -1, publishedAt: -1 })
        .limit(limit)
        .lean();

      const normalized: IntelligenceArticle[] = articles.map((a: any) => ({
        id: String(a._id),
        title: a.title,
        slug: a.slug,
        summary: a.summary,
        source: a.source,
        sourceUrl: a.sourceUrl,
        author: a.author || undefined,
        publishedAt: new Date(a.publishedAt).toISOString(),
        categories: a.categories || [],
        topics: a.topics || [],
        sentiment: a.sentiment || 'NEUTRAL',
        importance: a.importance || 5,
        trustScore: a.trustScore || 50,
        readingTimeMinutes: a.content
          ? Math.max(1, Math.ceil(a.content.split(/\s+/).length / 200))
          : undefined,
        coverImage: undefined,
        aiDigest: a.aiDigest || undefined,
        relatedEntities: (a.relatedEntities || []).map((e: any) => ({
          id: String(e.entityId),
          type: e.type,
          name: e.name,
        })),
      }));

      await setCache(cacheKey, normalized, CACHE_TTL);
      return normalized;
    } catch (error) {
      logger.error('NewsService.getBreakingNews failed', error);
      return [];
    }
  }
}
