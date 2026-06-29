import { UserActivity, SearchHistory } from '@/models';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Types } from 'mongoose';

export class HistoryService {
  async logActivity(
    userId: string,
    targetId: string,
    targetType: string,
    action: 'VIEW' | 'SEARCH' | 'COMPARE',
    metadata?: any
  ) {
    await connectToDatabase();

    // Upsert to keep only the most recent interaction for this specific item to prevent duplicates in history
    await UserActivity.findOneAndUpdate(
      { userId: new Types.ObjectId(userId), targetId: new Types.ObjectId(targetId), action },
      { $set: { targetType, metadata, createdAt: new Date() } },
      { upsert: true, new: true }
    );
  }

  async getRecentActivity(userId: string, limit: number = 10) {
    await connectToDatabase();
    return UserActivity.find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('targetId')
      .lean();
  }

  async logSearch(
    userId: string | undefined,
    sessionId: string,
    query: string,
    filters: any = {},
    resultCount: number = 0
  ) {
    await connectToDatabase();
    await SearchHistory.create({
      userId: userId ? new Types.ObjectId(userId) : undefined,
      sessionId,
      query,
      filters,
      resultCount,
    });
  }

  async getRecentSearches(userId: string, limit: number = 5) {
    await connectToDatabase();
    // Get unique search queries
    const searches = await SearchHistory.aggregate([
      { $match: { userId: new Types.ObjectId(userId) } },
      { $sort: { createdAt: -1 } },
      { $group: { _id: '$query', lastSearched: { $first: '$createdAt' } } },
      { $sort: { lastSearched: -1 } },
      { $limit: limit },
    ]);
    return searches.map((s) => s._id);
  }
}
