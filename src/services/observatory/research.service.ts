// src/services/observatory/research.service.ts
// Fetches research papers from arXiv API.

import type { ResearchItem } from './observatory.types';
import { logger } from '@/lib/logger';
import { getCache, setCache } from './cache';

const CACHE_KEY = 'observatory:research';
const CACHE_TTL = 3600; // 1 hour

const ARXIV_API = 'https://export.arxiv.org/api/query';

export class ResearchService {
  static async getLatestPapers(limit = 10): Promise<ResearchItem[]> {
    const cacheKey = `${CACHE_KEY}:${limit}`;
    const cached = await getCache<ResearchItem[]>(cacheKey);
    if (cached) return cached;

    const arxivPapers = await this.fetchFromArXiv(limit);

    // Sort by date
    arxivPapers.sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    if (arxivPapers.length > 0) {
      await setCache(cacheKey, arxivPapers, CACHE_TTL);
    }

    return arxivPapers;
  }

  private static async fetchFromArXiv(limit: number): Promise<ResearchItem[]> {
    try {
      // Search for AI/ML/NLP papers
      const query = 'cat:cs.AI+OR+cat:cs.CL+OR+cat:cs.LG+OR+cat:cs.MA';
      const url = `${ARXIV_API}?search_query=${query}&sortBy=submittedDate&sortOrder=descending&start=0&max_results=${limit}`;

      const response = await fetch(url, {
        signal: AbortSignal.timeout(15000),
        headers: { Accept: 'application/atom+xml' },
      });

      if (!response.ok) {
        logger.warn('arXiv API returned non-OK', { status: response.status });
        return [];
      }

      const xml = await response.text();
      return this.parseArXivAtom(xml);
    } catch (error) {
      logger.error('ResearchService.fetchFromArXiv failed', error);
      return [];
    }
  }

  /**
   * Parse arXiv Atom XML response into ResearchItem[].
   * Uses simple regex-based parsing to avoid adding an XML library dependency.
   */
  private static parseArXivAtom(xml: string): ResearchItem[] {
    const entries: ResearchItem[] = [];
    const entryMatches = xml.match(/<entry>([\s\S]*?)<\/entry>/g);

    if (!entryMatches) return [];

    for (const entry of entryMatches) {
      try {
        const title = this.extractTag(entry, 'title')?.replace(/\s+/g, ' ').trim() || '';
        const summary = this.extractTag(entry, 'summary')?.replace(/\s+/g, ' ').trim() || '';
        const published = this.extractTag(entry, 'published') || '';
        const updated = this.extractTag(entry, 'updated') || '';
        const id = this.extractTag(entry, 'id') || '';

        // Extract arXiv ID from URL
        const arxivIdMatch = id.match(/abs\/(\d+\.\d+)/);
        const arxivId = arxivIdMatch ? arxivIdMatch[1] : id;

        // Extract authors
        const authorMatches = entry.match(/<author>\s*<name>(.*?)<\/name>/g) || [];
        const authors = authorMatches
          .map((m) => {
            const nameMatch = m.match(/<name>(.*?)<\/name>/);
            return nameMatch ? nameMatch[1].trim() : '';
          })
          .filter(Boolean);

        // Extract categories
        const categoryMatches = entry.match(/term="([^"]+)"/g) || [];
        const categories = categoryMatches
          .map((m) => m.match(/term="([^"]+)"/)?.[1] || '')
          .filter((c) => c.startsWith('cs.'));

        // Extract PDF link
        const pdfMatch = entry.match(/href="([^"]*)"[^>]*title="pdf"/);
        const pdfUrl = pdfMatch ? pdfMatch[1] : undefined;

        entries.push({
          id: arxivId,
          title,
          authors,
          institution: undefined,
          abstract: summary,
          publishedAt: published,
          updatedAt: updated || undefined,
          arxivId,
          doi: undefined,
          paperUrl: `https://arxiv.org/abs/${arxivId}`,
          categories,
          citationCount: undefined,
          codeUrl: undefined,
          hasCode: false,
          pdfUrl,
          source: 'arxiv',
        });
      } catch {
        // Skip malformed entries
        continue;
      }
    }

    return entries;
  }

  private static extractTag(xml: string, tag: string): string | null {
    const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`));
    return match ? match[1] : null;
  }
}
