import { EntityIndex, EntityType } from '@/models/EntityIndex';
import { connectToDatabase } from '@/lib/db/mongoose';
import mongoose from 'mongoose';

export class SearchService {
  async ensureConnection() {
    await connectToDatabase();
  }

  /**
   * Universal text search across all indexed entities.
   */
  async universalSearch(query: string, filters?: { type?: EntityType[]; limit?: number }) {
    await this.ensureConnection();

    const limit = filters?.limit || 20;
    const matchQuery: any = { $text: { $search: query } };

    if (filters?.type && filters.type.length > 0) {
      matchQuery.type = { $in: filters.type };
    }

    const results = await EntityIndex.find(matchQuery, { score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' }, popularity: -1 })
      .limit(limit);

    return results;
  }

  /**
   * Global search that groups results by type
   */
  async globalSearch(query: string, limit: number = 6) {
    const rawResults = await this.universalSearch(query, { limit: 50 });

    const results = {
      tools: [] as any[],
      workflows: [] as any[],
      collections: [] as any[],
      blogs: [] as any[],
    };

    for (const item of rawResults) {
      if (item.type === 'TOOL' && results.tools.length < limit) {
        results.tools.push({
          _id: item.entityId,
          slug: item.slug,
          name: item.title,
          shortDescription: item.description,
          logo: item.image,
        });
      } else if (item.type === 'WORKFLOW' && results.workflows.length < limit) {
        results.workflows.push({
          _id: item.entityId,
          slug: item.slug,
          name: item.title,
          description: item.description,
          icon: item.image,
        });
      } else if (item.type === 'COLLECTION' && results.collections.length < limit) {
        results.collections.push({
          _id: item.entityId,
          slug: item.slug,
          name: item.title,
          description: item.description,
        });
      } else if (item.type === 'POST' && results.blogs.length < limit) {
        results.blogs.push({
          _id: item.entityId,
          slug: item.slug,
          title: item.title,
          summary: item.description,
        });
      }
    }

    return results;
  }

  /**
   * Get trending search terms
   */
  async getTrendingSearches() {
    return ['AI Agents', 'Video Generators', 'GPT-4 Tools', 'Copywriting', 'SEO', 'Automation'];
  }
}
