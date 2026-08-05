// src/services/observatory/huggingface.service.ts
// Fetches trending AI models from HuggingFace API.

import type { TrendingModel } from './observatory.types';
import { logger } from '@/lib/logger';
import { getCache, setCache } from './cache';

const CACHE_KEY = 'observatory:hf_models';
const CACHE_TTL = 1800; // 30 minutes

const HF_API_BASE = 'https://huggingface.co/api';

// Map known orgs to provider display names
const PROVIDER_MAP: Record<string, string> = {
  openai: 'OpenAI',
  meta: 'Meta',
  'meta-llama': 'Meta',
  google: 'Google',
  mistralai: 'Mistral',
  anthropic: 'Anthropic',
  microsoft: 'Microsoft',
  deepseek: 'DeepSeek',
  'deepseek-ai': 'DeepSeek',
  nvidia: 'NVIDIA',
  Qwen: 'Alibaba',
  stabilityai: 'Stability AI',
  'black-forest-labs': 'Black Forest Labs',
};

function inferProvider(author: string): string {
  const lower = author.toLowerCase();
  for (const [key, value] of Object.entries(PROVIDER_MAP)) {
    if (lower === key.toLowerCase()) return value;
  }
  return author;
}

export class HuggingFaceService {
  static async getTrendingModels(limit = 12): Promise<TrendingModel[]> {
    const cacheKey = `${CACHE_KEY}:${limit}`;
    const cached = await getCache<TrendingModel[]>(cacheKey);
    if (cached) return cached;

    try {
      // Strategy 1: Try the /api/trending endpoint first (returns truly trending models)
      const trendingResult = await this.fetchFromTrending(limit);
      if (trendingResult.length > 0) {
        await setCache(cacheKey, trendingResult, CACHE_TTL);
        return trendingResult;
      }

      // Strategy 2: Fallback to /api/models?sort=likes (most popular overall)
      const popularResult = await this.fetchFromModelsAPI(limit);
      if (popularResult.length > 0) {
        await setCache(cacheKey, popularResult, CACHE_TTL);
        return popularResult;
      }

      return [];
    } catch (error) {
      logger.error('HuggingFaceService.getTrendingModels failed', error);
      return [];
    }
  }

  private static async fetchFromTrending(limit: number): Promise<TrendingModel[]> {
    try {
      const response = await fetch(`${HF_API_BASE}/trending`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) return [];

      const data = await response.json();
      const items = (data.recentlyTrending || []).slice(0, limit);

      return items
        .filter((item: any) => item.repoType === 'model' || !item.repoType)
        .map((item: any) => {
          const repoData = item.repoData || {};
          const id = repoData.id || item.id || '';
          const author = id.split('/')[0] || 'unknown';
          const name = id.split('/').pop() || id;

          return {
            id,
            name,
            author,
            pipelineTag: repoData.pipeline_tag || undefined,
            downloads: repoData.downloads || 0,
            likes: repoData.likes || 0,
            trendingScore: undefined,
            lastModified: repoData.lastModified || new Date().toISOString(),
            tags: (repoData.tags || []).slice(0, 5),
            isOpenSource: true,
            license:
              (repoData.tags || [])
                .find((t: string) => t.startsWith('license:'))
                ?.replace('license:', '') || undefined,
            provider: inferProvider(author),
            libraryName: repoData.library_name || undefined,
            url: `https://huggingface.co/${id}`,
          };
        });
    } catch (error) {
      logger.debug('HuggingFaceService.fetchFromTrending failed', { error: String(error) });
      return [];
    }
  }

  private static async fetchFromModelsAPI(limit: number): Promise<TrendingModel[]> {
    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
      };
      if (process.env.HUGGINGFACE_TOKEN) {
        headers['Authorization'] = `Bearer ${process.env.HUGGINGFACE_TOKEN}`;
      }

      const response = await fetch(
        `${HF_API_BASE}/models?sort=likes&direction=-1&limit=${limit}&full=false`,
        { headers, signal: AbortSignal.timeout(10000) }
      );

      if (!response.ok) {
        throw new Error(`HuggingFace API returned ${response.status}`);
      }

      const models = await response.json();

      return models.map((m: any) => ({
        id: m.id || m.modelId,
        name: (m.id || m.modelId || '').split('/').pop() || m.id,
        author: (m.id || m.modelId || '').split('/')[0] || 'unknown',
        pipelineTag: m.pipeline_tag || undefined,
        downloads: m.downloads || 0,
        likes: m.likes || 0,
        trendingScore: undefined,
        lastModified: m.lastModified || new Date().toISOString(),
        tags: (m.tags || []).slice(0, 5),
        isOpenSource: true,
        license:
          m.cardData?.license ||
          (m.tags || []).find((t: string) => t.startsWith('license:'))?.replace('license:', '') ||
          undefined,
        provider: inferProvider((m.id || '').split('/')[0] || ''),
        libraryName: m.library_name || undefined,
        url: `https://huggingface.co/${m.id || m.modelId}`,
      }));
    } catch (error) {
      logger.error('HuggingFaceService.fetchFromModelsAPI failed', error);
      return [];
    }
  }
}
