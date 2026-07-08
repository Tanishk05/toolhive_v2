import { GraphNodeService } from './services/GraphNodeService';
import { RelationshipService } from './services/RelationshipService';
import { TraversalService } from './services/TraversalService';
import { EntityIndex, IEntityIndex } from '@/models/EntityIndex';
import { StructuredLogger } from '../observability/logger';
import mongoose from 'mongoose';

export class TaxonomyEngine {
  private logger = new StructuredLogger('TaxonomyEngine');
  private nodeService = new GraphNodeService();
  private relationshipService = new RelationshipService();
  private traversalService = new TraversalService();

  /**
   * Ensures a hierarchical category path exists in the Graph.
   * e.g. path = ["Artificial Intelligence", "Generative AI", "Text to Image"]
   */
  async establishTaxonomyPath(path: string[]): Promise<void> {
    if (path.length === 0) return;

    let parentNode: IEntityIndex | null = null;

    for (let i = 0; i < path.length; i++) {
      const categoryName = path[i];
      const slug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const type = i === 0 ? 'CATEGORY' : 'SUBCATEGORY';

      // 1. Ensure the Node Exists
      const currentNode = await this.nodeService.upsertNode({
        entityId: new mongoose.Types.ObjectId(), // Generate random ID for abstract concepts if they aren't backed by a collection yet
        type,
        slug,
        title: categoryName,
      });

      // 2. Establish Hierarchy Edge (PART_OF)
      if (parentNode) {
        await this.relationshipService.createEdge({
          sourceId: currentNode._id.toString(),
          targetId: parentNode._id.toString(),
          type: 'PART_OF',
          metadata: { source: 'TaxonomyEngine' },
        });
      }

      parentNode = currentNode;
    }

    this.logger.debug(`Established taxonomy path: ${path.join(' -> ')}`);
  }

  /**
   * Links a tool to a specific category, automatically linking it to parent categories via traversal.
   */
  async classifyTool(toolId: string, categorySlug: string): Promise<void> {
    const categoryNode = await this.nodeService.findNodeBySlug(categorySlug);
    if (!categoryNode) {
      this.logger.warn(`Cannot classify Tool ${toolId}. Category ${categorySlug} not found.`);
      return;
    }

    // Link Tool -> Category
    await this.relationshipService.createEdge({
      sourceId: toolId,
      targetId: categoryNode._id.toString(),
      type: 'BELONGS_TO',
      metadata: { source: 'TaxonomyEngine' },
    });
  }
}
