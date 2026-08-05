// src/services/observatory/github.service.ts
// Fetches trending AI repositories from GitHub API + internal DB.

import { connectToDatabase } from '@/lib/db/mongoose';
import { TrackedRepository } from '@/models/TrackedRepository';
import type { TrendingRepository } from './observatory.types';
import { logger } from '@/lib/logger';
import { getCache, setCache } from './cache';

const CACHE_KEY = 'observatory:github';
const CACHE_TTL = 900; // 15 minutes

const AI_TOPICS = [
  'llm',
  'large-language-model',
  'ai',
  'machine-learning',
  'deep-learning',
  'mcp',
  'model-context-protocol',
  'ai-agent',
  'langchain',
  'openai',
  'anthropic',
  'transformer',
  'rag',
  'embedding',
  'vector-database',
];

export class GitHubService {
  /**
   * Fetches trending AI repos. Strategy:
   * 1. Try GitHub Search API for recently-pushed, high-star AI repos
   * 2. Merge with internal TrackedRepository collection
   * 3. Deduplicate and sort by stars
   */
  static async getTrendingRepos(limit = 10): Promise<TrendingRepository[]> {
    const cacheKey = `${CACHE_KEY}:${limit}`;
    const cached = await getCache<TrendingRepository[]>(cacheKey);
    if (cached) return cached;

    const [externalRepos, internalRepos] = await Promise.all([
      this.fetchFromGitHub(limit),
      this.fetchFromDB(limit),
    ]);

    // Merge: prefer external data, deduplicate by fullName
    const seen = new Set<string>();
    const merged: TrendingRepository[] = [];

    for (const repo of [...externalRepos, ...internalRepos]) {
      const key = repo.fullName.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(repo);
      }
    }

    // Sort by stars descending
    merged.sort((a, b) => b.stars - a.stars);
    const result = merged.slice(0, limit);

    if (result.length > 0) {
      await setCache(cacheKey, result, CACHE_TTL);
    }

    return result;
  }

  private static async fetchFromGitHub(limit: number): Promise<TrendingRepository[]> {
    try {
      const token = process.env.GITHUB_TOKEN;
      const headers: Record<string, string> = {
        Accept: 'application/vnd.github+json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Search for AI repos pushed in the last 7 days with decent stars
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];

      const query = `topic:ai+pushed:>${sevenDaysAgo}+stars:>50`;

      const response = await fetch(
        `https://api.github.com/search/repositories?q=${query}&sort=stars&order=desc&per_page=${limit}`,
        { headers, signal: AbortSignal.timeout(10000) }
      );

      if (!response.ok) {
        logger.warn('GitHub API returned non-OK', { status: response.status });
        return [];
      }

      const data = await response.json();
      const items = data.items || [];

      return items.map((r: any) => ({
        id: String(r.id),
        fullName: r.full_name,
        owner: r.owner?.login || '',
        name: r.name,
        description: r.description || undefined,
        url: r.html_url,
        stars: r.stargazers_count || 0,
        forks: r.forks_count || 0,
        openIssues: r.open_issues_count || 0,
        watchers: r.watchers_count || 0,
        language: r.language || undefined,
        license: r.license?.spdx_id || undefined,
        topics: r.topics || [],
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        pushedAt: r.pushed_at,
        starsToday: undefined,
        starsThisWeek: undefined,
        detectedType: undefined,
      }));
    } catch (error) {
      logger.error('GitHubService.fetchFromGitHub failed', error);
      return [];
    }
  }

  private static async fetchFromDB(limit: number): Promise<TrendingRepository[]> {
    try {
      await connectToDatabase();

      const repos = await TrackedRepository.find({ isArchived: false })
        .sort({ stars: -1 })
        .limit(limit)
        .lean();

      return repos.map((r: any) => ({
        id: String(r._id),
        fullName: r.fullName,
        owner: r.owner,
        name: r.name,
        description: r.description || undefined,
        url: r.url,
        stars: r.stars || 0,
        forks: r.forks || 0,
        openIssues: r.openIssues || 0,
        watchers: r.watchers || 0,
        language: r.languages?.[0] || undefined,
        license: r.license || undefined,
        topics: r.topics || [],
        createdAt: new Date(r.createdAt).toISOString(),
        updatedAt: new Date(r.updatedAt).toISOString(),
        pushedAt: r.lastCommitAt
          ? new Date(r.lastCommitAt).toISOString()
          : new Date(r.updatedAt).toISOString(),
        starsToday: undefined,
        starsThisWeek: undefined,
        detectedType: r.detectedType || undefined,
      }));
    } catch (error) {
      logger.error('GitHubService.fetchFromDB failed', error);
      return [];
    }
  }
}
