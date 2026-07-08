import { BaseRepository } from './base.repository';
import {
  User,
  IUser,
  Tool,
  ITool,
  Workflow,
  IWorkflow,
  Collection,
  ICollection,
  Category,
  ICategory,
  Review,
  IReview,
  Bookmark,
  IBookmark,
  Tag,
  ITag,
  Company,
  ICompany,
  Blog,
  IBlog,
  Analytics,
  IAnalytics,
  ImportJob,
  IImportJob,
} from '@/models';

// --- User Repository ---
export class UserRepository extends BaseRepository<IUser> {
  constructor() {
    super(User);
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return this.findOne({ email });
  }
}

// --- Tool Repository ---
export class ToolRepository extends BaseRepository<ITool> {
  constructor() {
    super(Tool);
  }

  async findBySlug(slug: string): Promise<ITool | null> {
    return this.findOne({ slug, isDeleted: false });
  }

  async incrementViews(id: string): Promise<void> {
    // Basic increment, in a real scenario use analytics collection
    await this.model.findByIdAndUpdate(id, { $inc: { popularityScore: 1 } });
  }

  // Example of a specialized complex query
  async getTrendingTools(limit: number = 10): Promise<ITool[]> {
    return this.find(
      { status: 'PUBLISHED', isDeleted: false },
      { limit, sort: { popularityScore: -1, bookmarkCount: -1 } }
    );
  }
}

// --- Workflow Repository ---
export class WorkflowRepository extends BaseRepository<IWorkflow> {
  constructor() {
    super(Workflow);
  }

  async findBySlug(slug: string): Promise<IWorkflow | null> {
    return this.findOne({ slug, isDeleted: false });
  }
}

// --- Collection Repository ---
export class CollectionRepository extends BaseRepository<ICollection> {
  constructor() {
    super(Collection);
  }

  async findBySlug(slug: string): Promise<ICollection | null> {
    return this.findOne({ slug, isDeleted: false });
  }

  async getUserCollections(userId: string): Promise<ICollection[]> {
    return this.find({ ownerId: userId, isDeleted: false });
  }
}

// --- Category Repository ---
export class CategoryRepository extends BaseRepository<ICategory> {
  constructor() {
    super(Category);
  }

  async findBySlug(slug: string): Promise<ICategory | null> {
    return this.findOne({ slug });
  }
}

// --- Review Repository ---
export class ReviewRepository extends BaseRepository<IReview> {
  constructor() {
    super(Review);
  }

  async getReviewsForTarget(targetId: string, limit: number = 10): Promise<IReview[]> {
    return this.find(
      { targetId, moderationStatus: 'APPROVED' },
      { limit, sort: { createdAt: -1 }, populate: 'userId' }
    );
  }
}

// --- Bookmark Repository ---
export class BookmarkRepository extends BaseRepository<IBookmark> {
  constructor() {
    super(Bookmark);
  }

  async getUserBookmarks(userId: string, targetType?: string): Promise<IBookmark[]> {
    const query: any = { userId };
    if (targetType) query.targetType = targetType;
    return this.find(query, { sort: { createdAt: -1 } });
  }

  async hasBookmarked(userId: string, targetId: string): Promise<boolean> {
    const bookmark = await this.findOne({ userId, targetId });
    return !!bookmark;
  }
}

// --- Company Repository ---
export class CompanyRepository extends BaseRepository<ICompany> {
  constructor() {
    super(Company);
  }

  async findBySlug(slug: string): Promise<ICompany | null> {
    return this.findOne({ slug });
  }
}

// --- Tag Repository ---
export class TagRepository extends BaseRepository<ITag> {
  constructor() {
    super(Tag);
  }

  async findBySlug(slug: string): Promise<ITag | null> {
    return this.findOne({ slug });
  }
}

// --- Blog Repository ---
export class BlogRepository extends BaseRepository<IBlog> {
  constructor() {
    super(Blog);
  }

  async findBySlug(slug: string): Promise<IBlog | null> {
    return this.findOne({ slug, isDeleted: false });
  }
}

// --- Analytics Repository ---
export class AnalyticsRepository extends BaseRepository<IAnalytics> {
  constructor() {
    super(Analytics);
  }
}

// --- ImportJob Repository ---
export class ImportJobRepository extends BaseRepository<IImportJob> {
  constructor() {
    super(ImportJob);
  }
}
