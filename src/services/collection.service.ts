import { CollectionRepository, UserRepository } from '@/repositories';
import { redis } from '@/lib/redis/client';
import { APIError } from '@/lib/errors';
import { connectToDatabase } from '@/lib/db/mongoose';

export class CollectionService {
  private collectionRepo: CollectionRepository;
  private userRepo: UserRepository;

  constructor() {
    this.collectionRepo = new CollectionRepository();
    this.userRepo = new UserRepository();
  }

  async getCollectionBySlug(slug: string) {
    await connectToDatabase();
    const cacheKey = `collection:${slug}`;

    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached as string);
    } catch (e) {}

    const collection = await this.collectionRepo.findBySlug(slug);
    if (!collection) throw new APIError(404, 'Collection not found', 'NOT_FOUND');

    await collection.populate({
      path: 'tools',
      select: 'name slug logo pricing shortDescription tags categories bookmarkCount',
    });
    await collection.populate({
      path: 'workflows',
      select: 'title slug difficulty useCases bookmarkCount',
    });
    await collection.populate({ path: 'ownerId', select: 'name image role' });

    try {
      await redis.setex(cacheKey, 3600, JSON.stringify(collection));
    } catch (e) {}

    return collection;
  }

  async getCollections(query: any = {}, options: any = { limit: 20 }) {
    await connectToDatabase();
    return this.collectionRepo.find({ ...query, status: 'PUBLISHED', isPublic: true }, options);
  }

  async getTrendingCollections(limit: number = 6) {
    await connectToDatabase();
    const cacheKey = `trending_collections:${limit}`;

    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached as string);
    } catch (e) {}

    const collections = await this.collectionRepo.find(
      { status: 'PUBLISHED', isPublic: true },
      { limit, sort: { upvotes: -1 }, populate: { path: 'userId', select: 'name image' } }
    );

    try {
      await redis.setex(cacheKey, 1800, JSON.stringify(collections));
    } catch (e) {}

    return collections;
  }

  async getUserCollections(userId: string) {
    await connectToDatabase();
    return this.collectionRepo.find(
      { userId, status: { $ne: 'SOFT_DELETED' } },
      { sort: { updatedAt: -1 }, populate: { path: 'toolIds', select: 'name logo' } }
    );
  }
}
