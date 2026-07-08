import { EntityIndex } from '@/models/EntityIndex';
import { TraversalService } from '../services/TraversalService';
import { StructuredLogger } from '../../observability/logger';
import mongoose from 'mongoose';

export class EmbeddingPreparationService {
  private logger = new StructuredLogger('EmbeddingPreparationService');
  private traversalService = new TraversalService();

  /**
   * Prepares a Node and its Graph Context into a dense text string.
   * This is the exact format we will pass to a Vector DB or LLM in the future.
   * We do NOT generate embeddings yet, just prepare the data.
   */
  async generateGraphContextString(nodeId: string): Promise<string | null> {
    const node = await EntityIndex.findById(nodeId).exec();
    if (!node) return null;

    // Fetch immediate neighborhood
    const neighbors = await this.traversalService.getNeighbors(nodeId);
    const neighborTitles = neighbors.map((n) => n.title).join(', ');

    // Construct Semantic Payload
    const payload = `
Entity: ${node.title} (${node.type})
Description: ${node.description || 'N/A'}
Tags: ${(node.tags || []).join(', ')}
Popularity: ${node.popularity}
Connected Entities: ${neighborTitles || 'None'}
    `.trim();

    this.logger.debug(`Prepared Embedding Context for ${node.title}`);
    return payload;
  }
}
