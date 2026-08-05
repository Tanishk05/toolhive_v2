// src/services/observatory/mcp.service.ts
// Fetches MCP server data from internal MongoDB.

import { connectToDatabase } from '@/lib/db/mongoose';
import type { MCPServerItem } from './observatory.types';
import { logger } from '@/lib/logger';
import { getCache, setCache } from './cache';

const CACHE_KEY = 'observatory:mcp';
const CACHE_TTL = 600; // 10 minutes

export class MCPService {
  static async getLatestServers(limit = 8): Promise<MCPServerItem[]> {
    const cacheKey = `${CACHE_KEY}:${limit}`;
    const cached = await getCache<MCPServerItem[]>(cacheKey);
    if (cached) return cached;

    try {
      await connectToDatabase();

      // Import models dynamically to avoid circular deps
      const { default: mongoose } = await import('mongoose');

      // Query MCPWorkspace joined with latest MCPRelease
      const MCPWorkspaceModel = mongoose.models.MCPWorkspace;
      const MCPReleaseModel = mongoose.models.MCPRelease;

      if (!MCPWorkspaceModel || !MCPReleaseModel) {
        // If models aren't registered yet, try EntityIndex as fallback
        const { EntityIndex } = await import('@/models/EntityIndex');
        const mcpEntities = await EntityIndex.find({ type: 'MCP_SERVER' })
          .sort({ createdAt: -1 })
          .limit(limit)
          .lean();

        const result: MCPServerItem[] = mcpEntities.map((e: any) => ({
          id: String(e._id),
          name: e.title,
          slug: e.slug,
          description: e.description || undefined,
          version: '1.0.0',
          transports: ['stdio'],
          language: 'TypeScript',
          capabilities: [],
          toolCount: 0,
          status: 'STABLE' as const,
          provenance: 'Community Submission',
          createdAt: new Date(e.createdAt).toISOString(),
        }));

        await setCache(cacheKey, result, CACHE_TTL);
        return result;
      }

      // Aggregate: join workspaces with their latest release
      const servers = await MCPWorkspaceModel.aggregate([
        { $match: { visibility: 'PUBLIC' } },
        { $sort: { createdAt: -1 } },
        { $limit: limit },
        {
          $lookup: {
            from: 'mcpreleases',
            localField: 'activeReleaseId',
            foreignField: '_id',
            as: 'release',
          },
        },
        { $unwind: { path: '$release', preserveNullAndEmptyArrays: true } },
      ]);

      const result: MCPServerItem[] = servers.map((s: any) => ({
        id: String(s._id),
        name: s.name,
        slug: s.slug,
        description: s.description || undefined,
        version: s.release?.version || s.latestReleaseVersion || '1.0.0',
        transports: s.release?.manifest?.transports || ['stdio'],
        language: s.release?.manifest?.language || 'TypeScript',
        capabilities: s.release?.manifest?.capabilities || [],
        toolCount: s.release?.manifest?.tools?.length || 0,
        status: s.release?.status || 'STABLE',
        provenance: s.release?.provenance || 'Community Submission',
        createdAt: new Date(s.createdAt).toISOString(),
      }));

      await setCache(cacheKey, result, CACHE_TTL);
      return result;
    } catch (error) {
      logger.error('MCPService.getLatestServers failed', error);
      return [];
    }
  }
}
