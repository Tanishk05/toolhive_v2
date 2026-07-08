import { RelationshipService } from '../services/RelationshipService';
import { TraversalService } from '../services/TraversalService';
import { GraphNodeService } from '../services/GraphNodeService';
import { StructuredLogger } from '../../observability/logger';
import mongoose from 'mongoose';
import { IEntityIndex } from '@/models/EntityIndex';

export class SimilarityEngine {
  private logger = new StructuredLogger('SimilarityEngine');
  private relationshipService = new RelationshipService();
  private traversalService = new TraversalService();
  private nodeService = new GraphNodeService();

  /**
   * Calculates similarity between two nodes and creates a SIMILAR_TO edge if above threshold.
   * Based on Jaccard Similarity of their Tags and Categories.
   */
  async calculateSimilarity(
    nodeAId: string,
    nodeBId: string,
    threshold: number = 0.5
  ): Promise<number> {
    const nodeA = await this.nodeService.getNode(nodeAId);
    const nodeB = await this.nodeService.getNode(nodeBId);

    if (!nodeA || !nodeB) return 0;

    // 1. Tag Overlap
    const setA = new Set(nodeA.tags || []);
    const setB = new Set(nodeB.tags || []);

    let intersection = 0;
    for (const tag of setA) {
      if (setB.has(tag)) intersection++;
    }

    const union = setA.size + setB.size - intersection;
    const tagSimilarity = union === 0 ? 0 : intersection / union;

    // 2. Shared Neighbors (Graph Distance)
    const mutualNeighbors = await this.traversalService.getCommonNeighbors(nodeAId, nodeBId);
    const degreeA = await this.traversalService.getDegree(nodeAId);
    const degreeB = await this.traversalService.getDegree(nodeBId);

    const totalEdges = degreeA.total + degreeB.total;
    const graphSimilarity = totalEdges === 0 ? 0 : (mutualNeighbors.length * 2) / totalEdges;

    // Final weighted score (Tags are 60%, Graph is 40%)
    const finalScore = tagSimilarity * 0.6 + graphSimilarity * 0.4;

    if (finalScore >= threshold) {
      await this.relationshipService.createEdge({
        sourceId: nodeAId,
        targetId: nodeBId,
        type: 'SIMILAR_TO',
        weight: finalScore,
        metadata: {
          confidenceScore: finalScore,
          source: 'SimilarityEngine',
          reason: `Jaccard Tag Similarity: ${tagSimilarity.toFixed(2)}, Graph Sim: ${graphSimilarity.toFixed(2)}`,
        },
        bidirectional: true,
      });
      this.logger.debug(
        `Created SIMILAR_TO edge between ${nodeA.slug} and ${nodeB.slug} (Score: ${finalScore})`
      );
    }

    return finalScore;
  }
}
