import { EntityIndex, IEntityIndex } from '@/models/EntityIndex';
import { StructuredLogger } from '../observability/logger';

/**
 * Quality Gate for Programmatic SEO pages.
 * Ensures we only publish/render pages that satisfy Google's Helpful Content guidelines.
 */
export class PublishingEngine {
  private logger = new StructuredLogger('PublishingEngine');

  /**
   * Determines if a comparison between two tools is rich enough to be published/indexed.
   * Prevents generating "thin content" comparison pages.
   */
  canPublishComparison(toolA: Partial<IEntityIndex>, toolB: Partial<IEntityIndex>): boolean {
    if (!toolA || !toolB) return false;

    // Rule 1: Both tools must have basic descriptive content
    if (
      !toolA.description ||
      toolA.description.length < 50 ||
      !toolB.description ||
      toolB.description.length < 50
    ) {
      this.logger.debug(
        `Rejecting comparison ${toolA.slug} vs ${toolB.slug}: Insufficient description length.`
      );
      return false;
    }

    // Rule 2: Must have at least some overlapping tags to make a valid comparison
    const tagsA = toolA.tags || [];
    const tagsB = toolB.tags || [];
    const intersection = tagsA.filter((t) => tagsB.includes(t));

    // If they share no tags and aren't in the same category, they probably shouldn't be compared.
    if (intersection.length === 0 && toolA.type !== toolB.type) {
      this.logger.debug(
        `Rejecting comparison ${toolA.slug} vs ${toolB.slug}: No shared tags or category.`
      );
      return false;
    }

    return true;
  }

  /**
   * Determines if a Category Hub is rich enough to be published/indexed.
   */
  async canPublishCategoryHub(categorySlug: string): Promise<boolean> {
    try {
      // Must have at least 5 tools in this category to constitute a "Hub"
      const count = await EntityIndex.countDocuments({ type: categorySlug.toUpperCase() });
      return count >= 5;
    } catch (error) {
      this.logger.error(`Error checking category hub publish status: ${categorySlug}`, error);
      return false;
    }
  }
}
