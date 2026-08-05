// src/services/observatory/companies.service.ts
// Fetches company intelligence from internal MongoDB.

import { connectToDatabase } from '@/lib/db/mongoose';
import { Company } from '@/models/Company';
import { EntityIndex } from '@/models/EntityIndex';
import type { CompanyIntel } from './observatory.types';
import { logger } from '@/lib/logger';
import { getCache, setCache } from './cache';

const CACHE_KEY = 'observatory:companies';
const CACHE_TTL = 1800; // 30 minutes

// Major AI companies we always want to track, even if not in DB
const TRACKED_COMPANIES = [
  { name: 'OpenAI', slug: 'openai', website: 'https://openai.com' },
  { name: 'Anthropic', slug: 'anthropic', website: 'https://anthropic.com' },
  { name: 'Google DeepMind', slug: 'google-deepmind', website: 'https://deepmind.google' },
  { name: 'Meta AI', slug: 'meta-ai', website: 'https://ai.meta.com' },
  { name: 'Microsoft', slug: 'microsoft', website: 'https://microsoft.com' },
  { name: 'NVIDIA', slug: 'nvidia', website: 'https://nvidia.com' },
  { name: 'Mistral AI', slug: 'mistral-ai', website: 'https://mistral.ai' },
  { name: 'xAI', slug: 'xai', website: 'https://x.ai' },
  { name: 'DeepSeek', slug: 'deepseek', website: 'https://deepseek.com' },
  { name: 'Cohere', slug: 'cohere', website: 'https://cohere.com' },
  { name: 'Perplexity', slug: 'perplexity', website: 'https://perplexity.ai' },
  { name: 'Cursor', slug: 'cursor', website: 'https://cursor.com' },
];

export class CompaniesService {
  static async getTrackedCompanies(): Promise<CompanyIntel[]> {
    const cached = await getCache<CompanyIntel[]>(CACHE_KEY);
    if (cached) return cached;

    try {
      await connectToDatabase();

      // Fetch companies from DB
      const dbCompanies = await Company.find().sort({ isVerified: -1, name: 1 }).limit(50).lean();

      // Get entity metrics for companies
      const companySlugs = [
        ...new Set([
          ...dbCompanies.map((c: any) => c.slug),
          ...TRACKED_COMPANIES.map((c) => c.slug),
        ]),
      ];

      // Count related entities per company name
      const companyNames = [
        ...new Set([
          ...dbCompanies.map((c: any) => c.name),
          ...TRACKED_COMPANIES.map((c) => c.name),
        ]),
      ];

      // Build company intel from DB data
      const dbIntel: CompanyIntel[] = dbCompanies.map((c: any) => ({
        id: String(c._id),
        name: c.name,
        slug: c.slug,
        logo: c.logo || undefined,
        website: c.website || undefined,
        description: c.description || undefined,
        country: c.country || undefined,
        isVerified: c.isVerified || false,
        socialLinks: c.socialLinks || {},
        metrics: {
          newsCount: 0,
          modelCount: 0,
          repoCount: 0,
          agentCount: 0,
        },
      }));

      // Add tracked companies that aren't in DB
      const dbSlugs = new Set(dbCompanies.map((c: any) => c.slug));
      const missingTracked: CompanyIntel[] = TRACKED_COMPANIES.filter(
        (tc) => !dbSlugs.has(tc.slug)
      ).map((tc) => ({
        id: tc.slug,
        name: tc.name,
        slug: tc.slug,
        logo: undefined,
        website: tc.website,
        description: undefined,
        country: undefined,
        isVerified: false,
        socialLinks: {},
        metrics: {
          newsCount: 0,
          modelCount: 0,
          repoCount: 0,
          agentCount: 0,
        },
      }));

      const result = [...dbIntel, ...missingTracked];

      await setCache(CACHE_KEY, result, CACHE_TTL);
      return result;
    } catch (error) {
      logger.error('CompaniesService.getTrackedCompanies failed', error);

      // Return tracked companies list as fallback (no DB needed)
      return TRACKED_COMPANIES.map((tc) => ({
        id: tc.slug,
        name: tc.name,
        slug: tc.slug,
        logo: undefined,
        website: tc.website,
        description: undefined,
        country: undefined,
        isVerified: false,
        socialLinks: {},
        metrics: { newsCount: 0, modelCount: 0, repoCount: 0, agentCount: 0 },
      }));
    }
  }
}
