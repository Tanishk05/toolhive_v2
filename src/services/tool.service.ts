import { ToolRepository, UserRepository } from '@/repositories';
import { redis } from '@/lib/redis/client';
import { APIError } from '@/lib/errors';
import { Tool } from '@/models/content';
import { connectToDatabase } from '@/lib/db/mongoose';
import { slugify } from '@/utils';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { inngest } from '@/lib/jobs/inngest';

export class ToolService {
  private toolRepo: ToolRepository;
  private userRepo: UserRepository;

  constructor() {
    this.toolRepo = new ToolRepository();
    this.userRepo = new UserRepository();
  }

  async getToolBySlug(slug: string) {
    const cacheKey = `tool:${slug}`;

    // Check Redis cache first
    const cached = await redis.get(cacheKey);
    if (cached) return cached;

    await connectToDatabase();
    const tool = await this.toolRepo.findBySlug(slug);
    if (!tool) throw new APIError(404, 'Tool not found', 'NOT_FOUND');

    // Cache for 1 hour
    await redis.setex(cacheKey, 3600, JSON.stringify(tool));
    return tool;
  }

  async createTool(data: any, userId: string) {
    await connectToDatabase();
    // Validate user exists and has permission
    const user = await this.userRepo.findById(userId);
    if (!user) throw new APIError(401, 'Unauthorized', 'UNAUTHORIZED');

    // Business Logic: Generate a unique slug if not provided, etc.
    const toolData = { ...data, createdBy: userId, status: 'DRAFT' };

    const newTool = await this.toolRepo.create(toolData);

    // Background async indexing into the Universal Graph
    GraphBuilder.indexTool(newTool).catch(console.error);

    // Fire background job to process images, index for search, notify admins, etc.
    await inngest.send({
      name: 'tool.created',
      data: { toolId: (newTool._id as any).toString(), userId },
    });

    return newTool;
  }

  async getTrendingTools(limit: number = 12) {
    const cacheKey = `trending_tools:${limit}`;
    const cached = await redis.get(cacheKey);
    if (cached) return cached;

    try {
      await connectToDatabase();
      const tools = await this.toolRepo.getTrendingTools(limit);
      await redis.setex(cacheKey, 1800, JSON.stringify(tools)); // Cache 30 mins
      return tools;
    } catch (error) {
      console.error('Failed to fetch trending tools (DB might be down):', error);
      return [];
    }
  }

  async getTools(query: any = {}, options: any = { limit: 24, sort: { createdAt: -1 } }) {
    await connectToDatabase();
    return this.toolRepo.find({ ...query, isDeleted: false, status: 'PUBLISHED' }, options);
  }
}
