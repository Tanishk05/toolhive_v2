import { EntityIndex, EntityType } from '@/models/EntityIndex';
import { Relationship, RelationshipType } from '@/models/Relationship';
import { connectToDatabase } from '@/lib/db/mongoose';
import mongoose from 'mongoose';

export class GraphService {
  async ensureConnection() {
    await connectToDatabase();
  }

  /**
   * Registers or updates an entity in the global graph index.
   */
  async upsertEntity(data: {
    entityId: string;
    type: EntityType;
    slug: string;
    title: string;
    description?: string;
    image?: string;
    url?: string;
    tags?: string[];
  }) {
    await this.ensureConnection();

    return EntityIndex.findOneAndUpdate(
      { entityId: new mongoose.Types.ObjectId(data.entityId), type: data.type },
      { ...data },
      { upsert: true, new: true }
    );
  }

  /**
   * Creates a directional edge between two entities.
   */
  async createRelationship(
    sourceId: string,
    targetId: string,
    type: RelationshipType,
    weight: number = 1
  ) {
    await this.ensureConnection();

    const sourceObjId = new mongoose.Types.ObjectId(sourceId);
    const targetObjId = new mongoose.Types.ObjectId(targetId);

    return Relationship.findOneAndUpdate(
      { sourceId: sourceObjId, targetId: targetObjId, type },
      { weight },
      { upsert: true, new: true }
    );
  }

  /**
   * Uses MongoDB $graphLookup to find all connected entities from a starting node.
   * By default, it searches outwards (source -> target).
   */
  async findConnectedEntities(entityIndexId: string, maxDepth: number = 2) {
    await this.ensureConnection();

    const results = await EntityIndex.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(entityIndexId) } },
      {
        $graphLookup: {
          from: 'relationships', // the collection name in lowercase
          startWith: '$_id',
          connectFromField: 'targetId',
          connectToField: 'sourceId',
          as: 'outgoingConnections',
          maxDepth: maxDepth - 1,
          depthField: 'distance',
        },
      },
    ]);

    if (!results || results.length === 0) return null;

    // We get relationships back. We need to populate the actual target entities.
    const rootNode = results[0];
    const targetIds = rootNode.outgoingConnections.map((conn: any) => conn.targetId);

    const connectedEntities = await EntityIndex.find({ _id: { $in: targetIds } });

    // Map relationships back to entities for a rich graph structure
    return {
      root: {
        _id: rootNode._id,
        title: rootNode.title,
        type: rootNode.type,
        slug: rootNode.slug,
        image: rootNode.image,
      },
      connections: rootNode.outgoingConnections
        .map((conn: any) => {
          const entity = connectedEntities.find(
            (e) => e._id.toString() === conn.targetId.toString()
          );
          return {
            type: conn.type,
            distance: conn.distance,
            weight: conn.weight,
            entity: entity
              ? {
                  _id: entity._id,
                  title: entity.title,
                  type: entity.type,
                  slug: entity.slug,
                  image: entity.image,
                }
              : null,
          };
        })
        .filter((c: any) => c.entity !== null),
    };
  }

  /**
   * Specific helper to find alternatives (two-way relationships)
   */
  async findAlternatives(entityIndexId: string) {
    await this.ensureConnection();
    const id = new mongoose.Types.ObjectId(entityIndexId);

    // Find where this entity is either the source or target of an 'ALTERNATIVE_TO' relation
    const relationships = await Relationship.find({
      $or: [
        { sourceId: id, type: 'ALTERNATIVE_TO' },
        { targetId: id, type: 'ALTERNATIVE_TO' },
      ],
    });

    const relatedIds = relationships.map((rel) =>
      rel.sourceId.toString() === id.toString() ? rel.targetId : rel.sourceId
    );

    return EntityIndex.find({ _id: { $in: relatedIds } });
  }

  /**
   * Specific helper to find integration chains
   */
  async findIntegrations(entityIndexId: string) {
    await this.ensureConnection();
    const id = new mongoose.Types.ObjectId(entityIndexId);

    const relationships = await Relationship.find({
      $or: [
        { sourceId: id, type: 'INTEGRATES_WITH' },
        { targetId: id, type: 'INTEGRATES_WITH' },
      ],
    });

    const relatedIds = relationships.map((rel) =>
      rel.sourceId.toString() === id.toString() ? rel.targetId : rel.sourceId
    );

    return EntityIndex.find({ _id: { $in: relatedIds } });
  }
}
