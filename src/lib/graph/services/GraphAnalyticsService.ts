import { Relationship } from '@/models/Relationship';
import { EntityIndex } from '@/models/EntityIndex';
import { StructuredLogger } from '../../observability/logger';

export class GraphAnalyticsService {
  private logger = new StructuredLogger('GraphAnalyticsService');

  /**
   * Scans for broken edges where the source or target node no longer exists in EntityIndex.
   * Useful for database health checks.
   */
  async findBrokenEdges(): Promise<number> {
    this.logger.info('Starting Graph Health Scan: Broken Edges');

    // In a real-world scenario with millions of rows, we'd use aggregation pipelines.
    // For now, we do a basic integrity check using $lookup in MongoDB.
    const brokenEdges = await Relationship.aggregate([
      {
        $lookup: {
          from: 'entityindices', // Mongoose usually lowercases and pluralizes
          localField: 'sourceId',
          foreignField: '_id',
          as: 'sourceNode',
        },
      },
      {
        $lookup: {
          from: 'entityindices',
          localField: 'targetId',
          foreignField: '_id',
          as: 'targetNode',
        },
      },
      {
        $match: {
          $or: [{ sourceNode: { $size: 0 } }, { targetNode: { $size: 0 } }],
        },
      },
    ]);

    this.logger.warn(`Found ${brokenEdges.length} broken edges.`);
    return brokenEdges.length;
  }

  /**
   * Finds 'Orphan' nodes that have no relationships.
   */
  async findOrphanNodes(): Promise<number> {
    this.logger.info('Starting Graph Health Scan: Orphan Nodes');

    const orphans = await EntityIndex.aggregate([
      {
        $lookup: {
          from: 'relationships',
          localField: '_id',
          foreignField: 'sourceId',
          as: 'outEdges',
        },
      },
      {
        $lookup: {
          from: 'relationships',
          localField: '_id',
          foreignField: 'targetId',
          as: 'inEdges',
        },
      },
      {
        $match: {
          outEdges: { $size: 0 },
          inEdges: { $size: 0 },
        },
      },
    ]);

    this.logger.warn(`Found ${orphans.length} orphan nodes.`);
    return orphans.length;
  }
}
