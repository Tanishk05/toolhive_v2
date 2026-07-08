import { TraversalService } from '../services/TraversalService';
import { EntityIndex } from '@/models/EntityIndex';
import { EventBus } from '../../events/EventBus';
import { StructuredLogger } from '../../observability/logger';
import mongoose from 'mongoose';

export class TrendPropagationService {
  private logger = new StructuredLogger('TrendPropagationService');
  private traversalService = new TraversalService();

  /**
   * Disseminates a popularity spike to adjacent nodes.
   * Useful when an AI model (like ChatGPT) trends, its dependencies and integrations should also see a boost.
   *
   * @param nodeId The root node experiencing the trend
   * @param boostValue The amount to boost popularity
   * @param maxDepth How many hops to propagate (default 2 to prevent infinite loops)
   * @param decayFactor How much the boost degrades per hop (e.g. 0.5 means 50% reduction per hop)
   */
  async propagateTrend(
    nodeId: string | mongoose.Types.ObjectId,
    boostValue: number,
    maxDepth: number = 2,
    decayFactor: number = 0.5
  ): Promise<void> {
    if (maxDepth <= 0 || boostValue < 1) return;

    // Apply boost to the root node
    await EntityIndex.findByIdAndUpdate(nodeId, {
      $inc: { popularity: boostValue },
    });

    this.logger.debug(`Applied trend boost of +${boostValue.toFixed(1)} to Node ${nodeId}`);

    // Get immediate neighbors
    const neighbors = await this.traversalService.getNeighbors(nodeId);

    // Calculate the decayed boost for the next hop
    const nextBoost = boostValue * decayFactor;

    for (const neighbor of neighbors) {
      // Recursive call with reduced depth and decayed boost
      await this.propagateTrend(neighbor._id, nextBoost, maxDepth - 1, decayFactor);
    }

    if (maxDepth === 2) {
      // Only emit on the top-level call
      EventBus.publish('trend.propagated', { rootNodeId: nodeId, initialBoost: boostValue });
    }
  }
}
