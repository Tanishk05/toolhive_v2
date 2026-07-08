import { RelationshipService } from '../services/RelationshipService';
import { GraphNodeService } from '../services/GraphNodeService';
import { StructuredLogger } from '../../observability/logger';
import { EntityIndex } from '@/models/EntityIndex';

export class AutomaticDiscoveryEngine {
  private logger = new StructuredLogger('AutomaticDiscoveryEngine');
  private relationshipService = new RelationshipService();

  /**
   * Scans a specific tool's metadata and infers relationships automatically.
   * e.g. Automatically linking a tool to its COMPANY node.
   */
  async inferRelationships(
    toolId: string,
    companySlug?: string,
    platforms?: string[]
  ): Promise<void> {
    this.logger.debug(`Starting inference for Tool ${toolId}`);

    // Infer Company Relationship
    if (companySlug) {
      const companyNode = await EntityIndex.findOne({ slug: companySlug, type: 'COMPANY' }).exec();
      if (companyNode) {
        await this.relationshipService.createEdge({
          sourceId: toolId,
          targetId: companyNode._id.toString(),
          type: 'BELONGS_TO',
          metadata: {
            source: 'AutomaticDiscoveryEngine',
            reason: 'Inferred from companySlug metadata',
          },
        });
      }
    }

    // Infer Platform Relationships
    if (platforms && platforms.length > 0) {
      for (const platform of platforms) {
        const platformNode = await EntityIndex.findOne({
          slug: platform.toLowerCase(),
          type: 'PLATFORM',
        }).exec();
        if (platformNode) {
          await this.relationshipService.createEdge({
            sourceId: toolId,
            targetId: platformNode._id.toString(),
            type: 'AVAILABLE_ON',
            metadata: {
              source: 'AutomaticDiscoveryEngine',
              reason: 'Inferred from platforms metadata',
            },
          });
        }
      }
    }
  }
}
