import { Relationship } from '@/models/Relationship';
import { EventBus } from '../../events/EventBus';
import { StructuredLogger } from '../../observability/logger';
import mongoose from 'mongoose';

export class RelationshipScoringService {
  private logger = new StructuredLogger('RelationshipScoringService');

  /**
   * Increases the confidence score and weight of a relationship based on verification or strong evidence.
   */
  async strengthenRelationship(
    edgeId: string | mongoose.Types.ObjectId,
    boost: number = 0.1,
    evidence?: string
  ): Promise<void> {
    const edge = await Relationship.findById(edgeId).exec();
    if (!edge) return;

    let currentConfidence = edge.metadata?.confidenceScore || 0.5;
    let newConfidence = Math.min(1.0, currentConfidence + boost);

    let currentWeight = edge.weight || 1;
    let newWeight = currentWeight + boost * 10;

    const metadata = {
      ...edge.metadata,
      confidenceScore: newConfidence,
      evidence: evidence
        ? `${edge.metadata?.evidence || ''} | ${evidence}`
        : edge.metadata?.evidence,
    };

    await Relationship.findByIdAndUpdate(edgeId, {
      $set: { weight: newWeight, metadata },
    });

    this.logger.debug(
      `Relationship strengthened: ${edgeId} (Confidence: ${newConfidence.toFixed(2)})`
    );
    EventBus.publish('relationship.strengthened', { edgeId, newConfidence, newWeight });
  }

  /**
   * Decays the weight of a relationship over time if it is not actively verified or used.
   */
  async applyTimeDecay(
    edgeId: string | mongoose.Types.ObjectId,
    decayFactor: number = 0.05
  ): Promise<void> {
    const edge = await Relationship.findById(edgeId).exec();
    if (!edge) return;

    // Do not decay manually verified edges
    if (edge.metadata?.verified) return;

    let currentConfidence = edge.metadata?.confidenceScore || 0.5;
    let newConfidence = Math.max(0.1, currentConfidence - decayFactor);

    let currentWeight = edge.weight || 1;
    let newWeight = Math.max(0.1, currentWeight - decayFactor * 10);

    await Relationship.findByIdAndUpdate(edgeId, {
      $set: {
        weight: newWeight,
        'metadata.confidenceScore': newConfidence,
      },
    });

    this.logger.debug(`Relationship decayed: ${edgeId} (Confidence: ${newConfidence.toFixed(2)})`);
    EventBus.publish('relationship.weakened', { edgeId, newConfidence, newWeight });
  }
}
