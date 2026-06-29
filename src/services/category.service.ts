import { CategoryRepository } from '@/repositories';
import { redis } from '@/lib/redis/client';
import { connectToDatabase } from '@/lib/db/mongoose';

export class CategoryService {
  private categoryRepo: CategoryRepository;

  constructor() {
    this.categoryRepo = new CategoryRepository();
  }

  async getAllCategories() {
    await connectToDatabase();
    const cacheKey = 'all_categories';

    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached as string);
    } catch (e) {}

    const categories = await this.categoryRepo.find({}, { sort: { name: 1 } });

    try {
      await redis.setex(cacheKey, 86400, JSON.stringify(categories)); // Cache 24 hours
    } catch (e) {}

    return categories;
  }

  async getCategoryBySlug(slug: string) {
    await connectToDatabase();
    return this.categoryRepo.findBySlug(slug);
  }
}
