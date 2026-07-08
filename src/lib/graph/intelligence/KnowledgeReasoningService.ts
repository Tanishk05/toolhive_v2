import { Relationship } from '@/models/Relationship';
import { TraversalService } from '../services/TraversalService';
import { RelationshipService } from '../services/RelationshipService';
import { StructuredLogger } from '../../observability/logger';
import mongoose from 'mongoose';

export class KnowledgeReasoningService {
  private logger = new StructuredLogger('KnowledgeReasoningService');
  private traversalService = new TraversalService();
  private relationshipService = new RelationshipService();

  /**
   * Infers transitive relationships.
   * Rule: If A INTEGRATES_WITH B, and B INTEGRATES_WITH C -> suggest A RECOMMENDED_WITH C.
   */
  async inferTransitiveIntegrations(nodeAId: string): Promise<void> {
    const integrationsA = await Relationship.find({
      sourceId: new mongoose.Types.ObjectId(nodeAId),
      type: 'INTEGRATES_WITH',
    }).exec();

    for (const edge of integrationsA) {
      const nodeBId = edge.targetId;

      // Find what Node B integrates with (Node C)
      const integrationsB = await Relationship.find({
        sourceId: nodeBId,
        type: 'INTEGRATES_WITH',
      }).exec();

      for (const edgeB of integrationsB) {
        const nodeCId = edgeB.targetId.toString();

        // Prevent self-recommendation
        if (nodeCId === nodeAId) continue;

        // Check if A is already connected to C
        const existingConnection = await Relationship.findOne({
          sourceId: new mongoose.Types.ObjectId(nodeAId),
          targetId: new mongoose.Types.ObjectId(nodeCId),
        }).exec();

        if (!existingConnection) {
          // Infer a RECOMMENDED_WITH relationship
          await this.relationshipService.createEdge({
            sourceId: nodeAId,
            targetId: nodeCId,
            type: 'RECOMMENDED_WITH',
            metadata: {
              source: 'KnowledgeReasoningService',
              reason: `Transitive Inference: Both integrate via shared node ${nodeBId}`,
              confidenceScore: 0.6, // Medium confidence for inferred transitive links
            },
          });
          this.logger.debug(`Inferred RECOMMENDED_WITH: ${nodeAId} -> ${nodeCId}`);
        }
      }
    }
  }
}
