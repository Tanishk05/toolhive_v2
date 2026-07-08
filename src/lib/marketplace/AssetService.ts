import { MarketplaceAsset, IMarketplaceAsset } from '@/models/MarketplaceAsset';
import { EntityIndex } from '@/models/EntityIndex';
import { StructuredLogger } from '../observability/logger';
import mongoose from 'mongoose';

/**
 * Service managing the lifecycle, moderation, and graph projection of Marketplace Assets.
 */
export class AssetService {
  private logger = new StructuredLogger('AssetService');

  /**
   * Publishes an asset and automatically projects it into the Universal EntityIndex.
   * This ensures the asset is immediately discoverable via the Search and Recommendation engines.
   */
  async publishAsset(assetId: string, moderatorId: string): Promise<boolean> {
    try {
      const asset = await MarketplaceAsset.findById(assetId).exec();

      if (!asset) {
        throw new Error('Asset not found');
      }

      if (asset.status === 'PUBLISHED') {
        return true; // Already published
      }

      // Mark as published
      asset.status = 'PUBLISHED';
      asset.isVerified = true; // Assuming publication requires moderation approval
      await asset.save();

      // Project into the EntityIndex for Universal Discovery
      const mapAssetTypeToEntityType = (type: string) => {
        const mapping: Record<string, string> = {
          PROMPT_PACK: 'PROMPT_COLLECTION',
          WORKFLOW_TEMPLATE: 'WORKFLOW',
          MCP_SERVER: 'MCP_SERVER',
          AI_AGENT: 'AGENT',
          INTEGRATION: 'INTEGRATION',
          CLI_TOOL: 'TOOL',
          SDK: 'SDK',
          PLUGIN: 'TOOL',
        };
        return mapping[type] || 'TOOL';
      };

      await EntityIndex.findOneAndUpdate(
        { entityId: asset._id, type: mapAssetTypeToEntityType(asset.type) },
        {
          $set: {
            slug: asset.slug,
            title: asset.title,
            description: asset.description,
            image:
              asset.screenshots && asset.screenshots.length > 0 ? asset.screenshots[0] : undefined,
            tags: asset.tags,
            verified: true,
          },
        },
        { upsert: true }
      ).exec();

      this.logger.info(
        `Asset ${assetId} published by moderator ${moderatorId} and projected to EntityIndex.`
      );
      return true;
    } catch (error) {
      this.logger.error(`Failed to publish asset ${assetId}`, error);
      return false;
    }
  }

  /**
   * Submits a draft asset for review.
   */
  async submitForReview(assetId: string, authorId: string): Promise<boolean> {
    try {
      const asset = await MarketplaceAsset.findOne({ _id: assetId, authorId }).exec();
      if (!asset) return false;

      if (asset.status === 'DRAFT') {
        asset.status = 'IN_REVIEW';
        await asset.save();
        this.logger.info(`Asset ${assetId} submitted for review by author ${authorId}.`);
      }
      return true;
    } catch (error) {
      this.logger.error(`Failed to submit asset ${assetId} for review`, error);
      return false;
    }
  }
}
