import { Relationship } from '@/models/Relationship';
import { EventBus } from '../../events/EventBus';
import { StructuredLogger } from '../../observability/logger';

export class GraphEvolutionService {
  private logger = new StructuredLogger('GraphEvolutionService');

  /**
   * Cleans up relationships with extremely low confidence scores.
   * This ensures the graph prunes incorrect AI inferences over time.
   */
  async pruneWeakEdges(threshold: number = 0.2): Promise<number> {
    this.logger.info(`Starting Graph Evolution: Pruning edges below confidence ${threshold}`);

    const result = await Relationship.deleteMany({
      'metadata.confidenceScore': { $lt: threshold },
      'metadata.verified': { $ne: true }, // Never prune manually verified edges
    }).exec();

    const deletedCount = result.deletedCount || 0;

    if (deletedCount > 0) {
      this.logger.info(`Pruned ${deletedCount} weak edges from the graph.`);
      EventBus.publish('graph.health.changed', { action: 'prune', count: deletedCount });
    }

    return deletedCount;
  }
}
