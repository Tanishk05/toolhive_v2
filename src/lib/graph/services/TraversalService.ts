import { Relationship, RelationshipType } from '@/models/Relationship';
import { EntityIndex, IEntityIndex } from '@/models/EntityIndex';
import mongoose from 'mongoose';

export class TraversalService {
  /**
   * Retrieves all neighbor nodes of a given node, optionally filtered by relationship type.
   */
  async getNeighbors(
    nodeId: string | mongoose.Types.ObjectId,
    type?: RelationshipType
  ): Promise<IEntityIndex[]> {
    const query: any = { sourceId: new mongoose.Types.ObjectId(nodeId) };
    if (type) query.type = type;

    const edges = await Relationship.find(query).exec();
    const targetIds = edges.map((e) => e.targetId);

    if (targetIds.length === 0) return [];

    return EntityIndex.find({ _id: { $in: targetIds } }).exec();
  }

  /**
   * Calculates the degree (number of edges) of a node.
   */
  async getDegree(
    nodeId: string | mongoose.Types.ObjectId
  ): Promise<{ in: number; out: number; total: number }> {
    const id = new mongoose.Types.ObjectId(nodeId);
    const [outCount, inCount] = await Promise.all([
      Relationship.countDocuments({ sourceId: id }),
      Relationship.countDocuments({ targetId: id }),
    ]);
    return { in: inCount, out: outCount, total: inCount + outCount };
  }

  /**
   * Finds mutual connections between two nodes. (e.g. they both Integrate With the same API)
   */
  async getCommonNeighbors(
    nodeA: string | mongoose.Types.ObjectId,
    nodeB: string | mongoose.Types.ObjectId,
    type?: RelationshipType
  ): Promise<IEntityIndex[]> {
    const idA = new mongoose.Types.ObjectId(nodeA);
    const idB = new mongoose.Types.ObjectId(nodeB);

    const queryA: any = { sourceId: idA };
    const queryB: any = { sourceId: idB };
    if (type) {
      queryA.type = type;
      queryB.type = type;
    }

    const [edgesA, edgesB] = await Promise.all([
      Relationship.find(queryA).exec(),
      Relationship.find(queryB).exec(),
    ]);

    const targetSetA = new Set(edgesA.map((e) => e.targetId.toString()));
    const mutualTargetIds = edgesB
      .map((e) => e.targetId.toString())
      .filter((id) => targetSetA.has(id));

    if (mutualTargetIds.length === 0) return [];

    return EntityIndex.find({ _id: { $in: mutualTargetIds } }).exec();
  }
}
