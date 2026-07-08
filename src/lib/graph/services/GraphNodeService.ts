import { EntityIndex, IEntityIndex, EntityType } from '@/models/EntityIndex';
import mongoose from 'mongoose';
import { EventBus } from '../../events/EventBus';
import { StructuredLogger } from '../../observability/logger';

export class GraphNodeService {
  private logger = new StructuredLogger('GraphNodeService');

  /**
   * Upserts a node into the Graph (EntityIndex)
   */
  async upsertNode(data: {
    entityId: string | mongoose.Types.ObjectId;
    type: EntityType;
    slug: string;
    title: string;
    description?: string;
    image?: string;
    url?: string;
    tags?: string[];
  }): Promise<IEntityIndex> {
    try {
      const node = await EntityIndex.findOneAndUpdate(
        { entityId: new mongoose.Types.ObjectId(data.entityId), type: data.type },
        { $set: data },
        { new: true, upsert: true }
      );

      this.logger.debug(`Node Upserted: ${data.slug} [${data.type}]`);
      EventBus.publish('node.updated', { nodeId: node._id, slug: node.slug });

      return node;
    } catch (err: any) {
      this.logger.error(`Failed to upsert node: ${data.slug}`, err);
      throw err;
    }
  }

  /**
   * Fetches a Node by its ID.
   */
  async getNode(id: string): Promise<IEntityIndex | null> {
    return EntityIndex.findById(id).exec();
  }

  /**
   * Finds a Node by slug and type.
   */
  async findNodeBySlug(slug: string, type?: EntityType): Promise<IEntityIndex | null> {
    const query: any = { slug };
    if (type) query.type = type;
    return EntityIndex.findOne(query).exec();
  }
}
