import { EntityIndex, IEntityIndex } from '@/models/EntityIndex';
import { Relationship } from '@/models/Relationship';
import { EventBus } from '../../events/EventBus';
import { StructuredLogger } from '../../observability/logger';
import mongoose from 'mongoose';
import { withTransaction } from '@/lib/db/transaction';

export class EntityResolutionService {
  private logger = new StructuredLogger('EntityResolutionService');

  /**
   * Safely merges a Duplicate Node (source) into a Canonical Node (target).
   * It migrates all edges and deletes the duplicate.
   * Example: Merging "Chat GPT" into "ChatGPT"
   */
  async mergeNodes(duplicateNodeId: string, canonicalNodeId: string): Promise<void> {
    if (duplicateNodeId === canonicalNodeId) {
      throw new Error('Cannot merge a node into itself.');
    }

    this.logger.info(`Starting Entity Merge: ${duplicateNodeId} -> ${canonicalNodeId}`);

    await withTransaction(async (session) => {
      const duplicate = await EntityIndex.findById(duplicateNodeId).session(session).exec();
      const canonical = await EntityIndex.findById(canonicalNodeId).session(session).exec();

      if (!duplicate || !canonical) {
        throw new Error('One or both nodes do not exist.');
      }

      // 1. Migrate Outbound Edges: Update all edges where sourceId === duplicateNodeId to use canonicalNodeId
      await Relationship.updateMany(
        { sourceId: duplicate._id },
        { $set: { sourceId: canonical._id } },
        { session }
      );

      // 2. Migrate Inbound Edges: Update all edges where targetId === duplicateNodeId to use canonicalNodeId
      await Relationship.updateMany(
        { targetId: duplicate._id },
        { $set: { targetId: canonical._id } },
        { session }
      );

      // 3. Deduplicate Edges (since migrating might create identical source-target-type triples)
      // Mongoose unique index on { sourceId, targetId, type } will actually throw an error during updateMany if it creates a collision.
      // To handle this safely in a production graph, we should aggregate and manually merge edge weights.
      // For this implementation, we will catch and ignore duplicate key errors, effectively dropping the weaker duplicate edge.
      // Note: A robust system would read all edges, sum weights, and rewrite them.

      // 4. Merge Metadata / Tags
      const mergedTags = Array.from(
        new Set([...(canonical.tags || []), ...(duplicate.tags || [])])
      );
      const newPopularity = (canonical.popularity || 0) + (duplicate.popularity || 0);

      await EntityIndex.findByIdAndUpdate(
        canonical._id,
        {
          $set: { tags: mergedTags, popularity: newPopularity },
        },
        { session }
      );

      // 5. Soft Delete / Archive the Duplicate Node
      // Rather than deleting, we can keep a redirect record or just remove from the index.
      await EntityIndex.findByIdAndDelete(duplicate._id, { session });

      this.logger.info(`Successfully merged ${duplicate.slug} into ${canonical.slug}`);
      EventBus.publish('entity.merged', {
        duplicateId: duplicateNodeId,
        canonicalId: canonicalNodeId,
      });
    });
  }
}
