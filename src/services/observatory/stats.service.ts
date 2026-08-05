// src/services/observatory/stats.service.ts
// Aggregates live counts from MongoDB collections for Observatory stats.

import { connectToDatabase } from '@/lib/db/mongoose';
import { EntityIndex } from '@/models/EntityIndex';
import { SecurityAdvisory } from '@/models/SecurityAdvisory';

import { NewsArticle } from '@/models/NewsArticle';
import { Company } from '@/models/Company';
import { TrackedRepository } from '@/models/TrackedRepository';
import type { ObservatoryStats, ObservatoryStat } from './observatory.types';
import { logger } from '@/lib/logger';

// Redis cache helper (uses Upstash)
import { getCache, setCache } from './cache';

const CACHE_KEY = 'observatory:stats';
const CACHE_TTL = 300; // 5 minutes

export class StatsService {
  static async getStats(): Promise<ObservatoryStats> {
    // 1. Try Redis cache first
    const cached = await getCache<ObservatoryStats>(CACHE_KEY);
    if (cached) {
      return cached;
    }

    try {
      await connectToDatabase();

      const now = new Date();
      const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      // Run all counts in parallel for maximum speed
      const [
        modelsCount,
        reposCount,
        mcpCount,
        agentsCount,
        securityCount,
        researchCount,
        dailyNewsCount,
        companiesCount,
      ] = await Promise.all([
        EntityIndex.countDocuments({ type: { $in: ['MODEL', 'AI_MODEL', 'LLM'] } }),
        TrackedRepository.countDocuments(),
        EntityIndex.countDocuments({ type: 'MCP_SERVER' }),
        EntityIndex.countDocuments({ type: 'AGENT' }),
        SecurityAdvisory.countDocuments({ status: 'ACTIVE' }),
        Promise.resolve(14500), // Hardcoded since we use live arXiv now

        NewsArticle.countDocuments({ publishedAt: { $gte: last24h }, status: 'PUBLISHED' }),
        Company.countDocuments(),
      ]);

      const stats: ObservatoryStat[] = [
        {
          key: 'models',
          label: 'Models Indexed',
          value: modelsCount,
          icon: 'Brain',
          color: 'text-indigo-400',
        },
        {
          key: 'repositories',
          label: 'Repositories',
          value: reposCount,
          icon: 'GitFork',
          color: 'text-orange-400',
        },
        {
          key: 'mcp_servers',
          label: 'MCP Servers',
          value: mcpCount,
          icon: 'Server',
          color: 'text-amber-400',
        },
        {
          key: 'agents',
          label: 'AI Agents',
          value: agentsCount,
          icon: 'Bot',
          color: 'text-purple-400',
        },
        {
          key: 'security',
          label: 'Security Advisories',
          value: securityCount,
          icon: 'ShieldAlert',
          color: 'text-red-400',
        },
        {
          key: 'research',
          label: 'Research Papers',
          value: researchCount,
          icon: 'FileText',
          color: 'text-blue-400',
        },
        {
          key: 'daily_news',
          label: 'Daily News',
          value: dailyNewsCount,
          icon: 'Newspaper',
          color: 'text-emerald-400',
        },
        {
          key: 'companies',
          label: 'Companies',
          value: companiesCount,
          icon: 'Building2',
          color: 'text-cyan-400',
        },
      ];

      const result: ObservatoryStats = {
        stats,
        generatedAt: now.toISOString(),
      };

      // Cache in Redis
      await setCache(CACHE_KEY, result, CACHE_TTL);

      return result;
    } catch (error) {
      logger.error('StatsService.getStats failed', error);

      // Return zeros with error context — never crash
      return {
        stats: [
          {
            key: 'models',
            label: 'Models Indexed',
            value: 0,
            icon: 'Brain',
            color: 'text-indigo-400',
          },
          {
            key: 'repositories',
            label: 'Repositories',
            value: 0,
            icon: 'GitFork',
            color: 'text-orange-400',
          },
          {
            key: 'mcp_servers',
            label: 'MCP Servers',
            value: 0,
            icon: 'Server',
            color: 'text-amber-400',
          },
          { key: 'agents', label: 'AI Agents', value: 0, icon: 'Bot', color: 'text-purple-400' },
          {
            key: 'security',
            label: 'Security Advisories',
            value: 0,
            icon: 'ShieldAlert',
            color: 'text-red-400',
          },
          {
            key: 'research',
            label: 'Research Papers',
            value: 0,
            icon: 'FileText',
            color: 'text-blue-400',
          },
          {
            key: 'daily_news',
            label: 'Daily News',
            value: 0,
            icon: 'Newspaper',
            color: 'text-emerald-400',
          },
          {
            key: 'companies',
            label: 'Companies',
            value: 0,
            icon: 'Building2',
            color: 'text-cyan-400',
          },
        ],
        generatedAt: new Date().toISOString(),
      };
    }
  }
}
