import {
  BookmarkRepository,
  ReviewRepository,
  ToolRepository,
  WorkflowRepository,
} from '@/repositories';
import { connectToDatabase } from '@/lib/db/mongoose';
import { APIError } from '@/lib/errors';
import { Types } from 'mongoose';

export class InteractionService {
  private bookmarkRepo: BookmarkRepository;
  private reviewRepo: ReviewRepository;
  private toolRepo: ToolRepository;
  private workflowRepo: WorkflowRepository;

  constructor() {
    this.bookmarkRepo = new BookmarkRepository();
    this.reviewRepo = new ReviewRepository();
    this.toolRepo = new ToolRepository();
    this.workflowRepo = new WorkflowRepository();
  }

  // --- Bookmarks ---

  async toggleBookmark(
    userId: string,
    targetId: string,
    targetType: 'Tool' | 'Workflow' | 'Blog' | 'Collection'
  ) {
    await connectToDatabase();

    const existing = await this.bookmarkRepo.findOne({ userId, targetId, targetType });

    if (existing) {
      // Remove bookmark
      await this.bookmarkRepo.deleteById(existing._id.toString());
      await this.updateBookmarkCount(targetId, targetType, -1);
      return { bookmarked: false };
    } else {
      // Add bookmark
      await this.bookmarkRepo.create({
        userId: new Types.ObjectId(userId) as any,
        targetId: new Types.ObjectId(targetId) as any,
        targetType,
      });
      await this.updateBookmarkCount(targetId, targetType, 1);
      return { bookmarked: true };
    }
  }

  async checkBookmark(userId: string, targetId: string) {
    await connectToDatabase();
    return this.bookmarkRepo.hasBookmarked(userId, targetId);
  }

  async getUserBookmarks(userId: string, targetType?: string, limit: number = 20) {
    await connectToDatabase();
    const query: any = { userId };
    if (targetType) query.targetType = targetType;
    return this.bookmarkRepo.model
      .find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('targetId')
      .lean();
  }

  private async updateBookmarkCount(targetId: string, targetType: string, change: number) {
    if (targetType === 'Tool') {
      await this.toolRepo.model.findByIdAndUpdate(targetId, { $inc: { bookmarkCount: change } });
    } else if (targetType === 'Workflow') {
      await this.workflowRepo.model.findByIdAndUpdate(targetId, {
        $inc: { bookmarkCount: change },
      });
    }
    // Implement for others as needed
  }

  // --- Reviews ---

  async getReviews(targetId: string, limit: number = 10) {
    await connectToDatabase();
    return this.reviewRepo.getReviewsForTarget(targetId, limit);
  }

  async addReview(
    userId: string,
    targetId: string,
    targetType: 'Tool' | 'Workflow',
    data: { rating: number; content: string; title?: string }
  ) {
    await connectToDatabase();

    // Check if already reviewed
    const existing = await this.reviewRepo.findOne({ userId, targetId });
    if (existing) throw new APIError(400, 'You have already reviewed this item', 'BAD_REQUEST');

    const review = await this.reviewRepo.create({
      userId: new Types.ObjectId(userId) as any,
      targetId: new Types.ObjectId(targetId) as any,
      targetType,
      rating: data.rating,
      content: data.content,
      title: data.title,
    });

    // We should ideally update the average rating of the target asynchronously via Inngest
    // but for now we'll do a simple recalculation (or leave it to background jobs)

    return review;
  }
}
