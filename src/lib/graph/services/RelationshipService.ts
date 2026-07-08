import { Relationship, IRelationship, RelationshipType } from '@/models/Relationship';
import mongoose from 'mongoose';
import { EventBus } from '../../events/EventBus';
import { StructuredLogger } from '../../observability/logger';

export class RelationshipService {
  private logger = new StructuredLogger('RelationshipService');

  /**
   * Upserts an edge between two nodes.
   * If a bidirectional mapping exists (e.g., SIMILAR_TO), it handles it via the flag.
   */
  async createEdge(data: {
    sourceId: string | mongoose.Types.ObjectId;
    targetId: string | mongoose.Types.ObjectId;
    type: RelationshipType;
    weight?: number;
    metadata?: IRelationship['metadata'];
    bidirectional?: boolean;
  }): Promise<IRelationship> {
    try {
      const edge = await Relationship.findOneAndUpdate(
        {
          sourceId: new mongoose.Types.ObjectId(data.sourceId),
          targetId: new mongoose.Types.ObjectId(data.targetId),
          type: data.type,
        },
        {
          $set: {
            weight: data.weight || 1,
            metadata: data.metadata,
          },
        },
        { new: true, upsert: true }
      );

      this.logger.debug(`Edge Created: ${data.sourceId} -> [${data.type}] -> ${data.targetId}`);
      EventBus.publish('relationship.created', { edgeId: edge._id });

      // Handle Bidirectional
      if (data.bidirectional) {
        await Relationship.findOneAndUpdate(
          {
            sourceId: new mongoose.Types.ObjectId(data.targetId),
            targetId: new mongoose.Types.ObjectId(data.sourceId),
            type: data.type,
          },
          { $set: { weight: data.weight || 1, metadata: data.metadata } },
          { new: true, upsert: true }
        );
      }

      return edge;
    } catch (err: any) {
      this.logger.error(`Failed to create edge [${data.type}]`, err);
      throw err;
    }
  }

  /**
   * Deletes an edge.
   */
  async deleteEdge(
    sourceId: string,
    targetId: string,
    type: RelationshipType,
    bidirectional: boolean = false
  ): Promise<void> {
    await Relationship.findOneAndDelete({ sourceId, targetId, type });
    if (bidirectional) {
      await Relationship.findOneAndDelete({ sourceId: targetId, targetId: sourceId, type });
    }
    EventBus.publish('relationship.deleted', { sourceId, targetId, type });
  }

  /**
   * Gets all outgoing edges for a node.
   */
  async getEdges(nodeId: string, type?: RelationshipType): Promise<IRelationship[]> {
    const query: any = { sourceId: nodeId };
    if (type) query.type = type;
    return Relationship.find(query).exec();
  }

  /**
   * Gets all incoming edges for a node.
   */
  async getIncomingEdges(nodeId: string, type?: RelationshipType): Promise<IRelationship[]> {
    const query: any = { targetId: nodeId };
    if (type) query.type = type;
    return Relationship.find(query).exec();
  }
}
