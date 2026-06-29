import { WorkflowRepository, ToolRepository, UserRepository } from '@/repositories';
import { redis } from '@/lib/redis/client';
import { APIError } from '@/lib/errors';
import { connectToDatabase } from '@/lib/db/mongoose';

export class WorkflowService {
  private workflowRepo: WorkflowRepository;
  private toolRepo: ToolRepository;
  private userRepo: UserRepository;

  constructor() {
    this.workflowRepo = new WorkflowRepository();
    this.toolRepo = new ToolRepository();
    this.userRepo = new UserRepository();
  }

  async getWorkflowBySlug(slug: string) {
    await connectToDatabase();
    const cacheKey = `workflow:${slug}`;

    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached as string);
    } catch (e) {
      console.warn('Redis cache miss/error for workflow:', slug);
    }

    const workflow = await this.workflowRepo.findBySlug(slug);
    if (!workflow) throw new APIError(404, 'Workflow not found', 'NOT_FOUND');

    // Populate tools used
    await workflow.populate({
      path: 'steps.toolsUsed',
      select: 'name slug logo pricing shortDescription',
    });
    // Populate author
    await workflow.populate({ path: 'authorId', select: 'name image role' });

    // We could populate alternatives or related too

    try {
      await redis.setex(cacheKey, 3600, JSON.stringify(workflow));
    } catch (e) {}

    return workflow;
  }

  async getWorkflows(query: any = {}, options: any = { limit: 20 }) {
    await connectToDatabase();
    return this.workflowRepo.find({ ...query, isDeleted: false, status: 'PUBLISHED' }, options);
  }

  async getTrendingWorkflows(limit: number = 6) {
    await connectToDatabase();
    const cacheKey = `trending_workflows:${limit}`;

    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached as string);
    } catch (e) {}

    const workflows = await this.workflowRepo.find(
      { status: 'PUBLISHED', isDeleted: false },
      { limit, sort: { bookmarkCount: -1, 'ratings.average': -1 } }
    );

    try {
      await redis.setex(cacheKey, 1800, JSON.stringify(workflows));
    } catch (e) {}

    return workflows;
  }
}
