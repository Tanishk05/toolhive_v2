import { UserProfile } from '@/models/UserProfile';
import { EventBus } from '../events/EventBus';
import { StructuredLogger } from '../observability/logger';

/**
 * Deterministic engine for calculating community trust and reputation.
 */
export class ReputationEngine {
  private logger = new StructuredLogger('ReputationEngine');

  // Point values for various community actions
  private static readonly POINTS = {
    PUBLISH_REVIEW: 15,
    REVIEW_UPVOTED: 2,
    PUBLISH_DISCUSSION: 5,
    ANSWER_ACCEPTED: 20,
    PUBLISH_COLLECTION: 10,
    COLLECTION_FOLLOWED: 1,
    MODERATION_STRIKE: -50,
  };

  // Badge thresholds
  private static readonly BADGE_THRESHOLDS = [
    { threshold: 100, badge: 'COMMUNITY_MEMBER' },
    { threshold: 500, badge: 'TRUSTED_CONTRIBUTOR' },
    { threshold: 1000, badge: 'TOP_REVIEWER' },
    { threshold: 5000, badge: 'KNOWLEDGE_BUILDER' },
  ];

  constructor() {
    // Listen for community events to automatically update reputation
    EventBus.subscribe('review.published', async (data) =>
      this.awardPoints(data.userId, ReputationEngine.POINTS.PUBLISH_REVIEW)
    );
    EventBus.subscribe('review.upvoted', async (data) =>
      this.awardPoints(data.authorId, ReputationEngine.POINTS.REVIEW_UPVOTED)
    );
    EventBus.subscribe('discussion.answered', async (data) => {
      if (data.accepted) {
        this.awardPoints(data.authorId, ReputationEngine.POINTS.ANSWER_ACCEPTED);
      }
    });
    EventBus.subscribe('collection.published', async (data) =>
      this.awardPoints(data.userId, ReputationEngine.POINTS.PUBLISH_COLLECTION)
    );
  }

  /**
   * Awards (or penalizes) reputation points and checks for new badges.
   */
  async awardPoints(userId: string, points: number): Promise<void> {
    if (!userId) return;

    try {
      const profile = await UserProfile.findOne({ userId }).exec();
      if (!profile) {
        this.logger.warn(`Cannot award points: UserProfile not found for ID ${userId}`);
        return;
      }

      profile.reputationScore += points;

      // Ensure reputation doesn't drop below 0
      if (profile.reputationScore < 0) {
        profile.reputationScore = 0;
      }

      // Check for new badges
      let newBadgeAwarded = false;
      for (const tier of ReputationEngine.BADGE_THRESHOLDS) {
        if (profile.reputationScore >= tier.threshold && !profile.badges.includes(tier.badge)) {
          profile.badges.push(tier.badge);
          newBadgeAwarded = true;
          this.logger.info(`Awarded badge ${tier.badge} to user ${profile.username}`);
        }
      }

      await profile.save();

      if (newBadgeAwarded) {
        EventBus.publish('badge.awarded', { userId, badges: profile.badges });
      }
    } catch (error) {
      this.logger.error('Failed to update reputation', error);
    }
  }
}
