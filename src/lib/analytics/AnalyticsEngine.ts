import { AnalyticsEvent, IAnalyticsEvent } from '@/models/AnalyticsEvent';
import { EventBus } from '../events/EventBus';
import { StructuredLogger } from '../observability/logger';
import mongoose from 'mongoose';
import { startOfWeek, subWeeks, endOfWeek } from 'date-fns';

/**
 * Aggregates and calculates trends from raw time-series events.
 */
export class AnalyticsEngine {
  private logger = new StructuredLogger('AnalyticsEngine');

  constructor() {
    // Silently capture events in the background
    EventBus.subscribe('search.executed', async (data) => this.recordEvent('SEARCH', data));
    EventBus.subscribe('tool.viewed', async (data) =>
      this.recordEvent('VIEW', data, data.toolId, 'TOOL')
    );
    EventBus.subscribe('recommendation.clicked', async (data) =>
      this.recordEvent('RECOMMENDATION_CLICK', data, data.toolId, 'TOOL')
    );
  }

  /**
   * Records a raw event to the time-series collection.
   */
  async recordEvent(
    eventType: IAnalyticsEvent['eventType'],
    metadata: any,
    entityId?: string,
    entityType?: string
  ) {
    try {
      await AnalyticsEvent.create({
        eventType,
        entityId: entityId ? new mongoose.Types.ObjectId(entityId) : undefined,
        entityType,
        metadata,
        sessionId: metadata.sessionId || 'anonymous',
      });
    } catch (error) {
      this.logger.error(`Failed to record analytics event: ${eventType}`, error);
    }
  }

  /**
   * Calculates the week-over-week growth rate for a specific tool.
   */
  async getToolMomentum(
    toolId: string
  ): Promise<{ growthRate: number; trend: 'UP' | 'DOWN' | 'FLAT' }> {
    const now = new Date();
    const currentWeekStart = startOfWeek(now);
    const lastWeekStart = startOfWeek(subWeeks(now, 1));
    const lastWeekEnd = endOfWeek(subWeeks(now, 1));

    try {
      const [currentWeekViews, lastWeekViews] = await Promise.all([
        AnalyticsEvent.countDocuments({
          entityId: new mongoose.Types.ObjectId(toolId),
          eventType: 'VIEW',
          createdAt: { $gte: currentWeekStart },
        }),
        AnalyticsEvent.countDocuments({
          entityId: new mongoose.Types.ObjectId(toolId),
          eventType: 'VIEW',
          createdAt: { $gte: lastWeekStart, $lt: lastWeekEnd },
        }),
      ]);

      if (lastWeekViews === 0) {
        return {
          growthRate: currentWeekViews > 0 ? 100 : 0,
          trend: currentWeekViews > 0 ? 'UP' : 'FLAT',
        };
      }

      const growthRate = ((currentWeekViews - lastWeekViews) / lastWeekViews) * 100;
      let trend: 'UP' | 'DOWN' | 'FLAT' = 'FLAT';

      if (growthRate > 5) trend = 'UP';
      if (growthRate < -5) trend = 'DOWN';

      return { growthRate: Math.round(growthRate), trend };
    } catch (error) {
      this.logger.error(`Failed to calculate momentum for tool ${toolId}`, error);
      return { growthRate: 0, trend: 'FLAT' };
    }
  }

  /**
   * Aggregates the fastest growing categories based on view events.
   * Returns category names and their view counts for the last 7 days.
   */
  async getTrendingCategories(): Promise<{ _id: string; count: number }[]> {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    try {
      const pipeline = [
        {
          $match: {
            eventType: 'VIEW',
            entityType: 'TOOL', // Assume we track category in metadata or we'd join EntityIndex here.
            // For simplicity, we assume metadata.category exists on VIEW events
            createdAt: { $gte: sevenDaysAgo },
          },
        },
        {
          $group: {
            _id: '$metadata.category',
            count: { $sum: 1 },
          },
        },
        {
          $sort: { count: -1 as const },
        },
        {
          $limit: 10,
        },
      ];

      return await AnalyticsEvent.aggregate(pipeline).exec();
    } catch (error) {
      this.logger.error('Failed to aggregate trending categories', error);
      return [];
    }
  }
}
