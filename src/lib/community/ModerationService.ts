import { UserProfile } from '@/models/UserProfile';
import { Review } from '@/models/Review';
import { Discussion } from '@/models/Discussion';
import { Collection } from '@/models/Collection';
import { StructuredLogger } from '../observability/logger';
import { ReputationEngine } from './ReputationEngine';

/**
 * Service to handle Trust & Safety operations across the community.
 */
export class ModerationService {
  private logger = new StructuredLogger('ModerationService');
  private reputationEngine = new ReputationEngine();

  /**
   * Soft deletes a piece of content and optionally penalizes the user.
   */
  async takeModerationAction(
    contentType: 'REVIEW' | 'DISCUSSION' | 'COLLECTION',
    contentId: string,
    moderatorId: string,
    reason: string
  ): Promise<boolean> {
    try {
      let contentDoc: any;

      switch (contentType) {
        case 'REVIEW':
          contentDoc = await Review.findById(contentId).exec();
          break;
        case 'DISCUSSION':
          contentDoc = await Discussion.findById(contentId).exec();
          break;
        case 'COLLECTION':
          contentDoc = await Collection.findById(contentId).exec();
          break;
      }

      if (!contentDoc) {
        this.logger.warn(`Content not found for moderation: ${contentType} ${contentId}`);
        return false;
      }

      // Soft delete
      contentDoc.status = 'SOFT_DELETED';
      await contentDoc.save();

      // Apply Strike to User
      const authorId = contentDoc.userId;
      const userProfile = await UserProfile.findOne({ userId: authorId }).exec();

      if (userProfile) {
        userProfile.moderationStrikes += 1;

        // If 3 strikes, auto-ban
        if (userProfile.moderationStrikes >= 3) {
          userProfile.isBanned = true;
          this.logger.info(`User ${userProfile.username} has been auto-banned due to 3 strikes.`);
        }

        await userProfile.save();

        // Apply Reputation Penalty
        await this.reputationEngine.awardPoints(authorId, -50); // Hardcoded strike penalty
      }

      this.logger.info(
        `Moderation action taken on ${contentType} ${contentId} by ${moderatorId}. Reason: ${reason}`
      );
      return true;
    } catch (error) {
      this.logger.error('Moderation action failed', error);
      return false;
    }
  }
}
