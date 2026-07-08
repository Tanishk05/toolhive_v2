import { ISearchDocument } from './SearchDocument';
import { TokenizationEngine } from './engines/TokenizationEngine';
import { SynonymEngine } from './engines/SynonymEngine';
import { EventBus } from '../events/EventBus';
import { StructuredLogger } from '../observability/logger';
import { EntityIndex, IEntityIndex } from '@/models/EntityIndex';
import { Relationship } from '@/models/Relationship';

/**
 * Manages the transformation of Database Models (EntityIndex) into highly optimized Search Documents.
 */
export class IndexPipeline {
  private logger = new StructuredLogger('IndexPipeline');

  /**
   * Rebuilds or incrementally updates the search document for a specific Entity.
   */
  async indexEntity(entityId: string): Promise<ISearchDocument | null> {
    const entity = await EntityIndex.findById(entityId).exec();
    if (!entity) return null;

    this.logger.debug(`Indexing Entity: ${entity.slug}`);

    // 1. Gather Text Content
    const textCorpus = [entity.title, entity.description || '', ...(entity.tags || [])].join(' ');

    // 2. Tokenize & Normalize
    let searchTokens = TokenizationEngine.tokenize(textCorpus);
    searchTokens = SynonymEngine.expandTokens(searchTokens);

    const autocompleteTokens = TokenizationEngine.generateAutocompleteTokens(entity.title);

    // 3. Gather Graph Signals (Relationships)
    const relationships = await Relationship.find({ sourceId: entity._id }).exec();
    let relationshipScore = 0;

    relationships.forEach((edge) => {
      relationshipScore += (edge.weight || 1) * (edge.metadata?.confidenceScore || 0.5);
    });

    // 4. Construct Search Document
    const searchDoc: ISearchDocument = {
      id: entity._id.toString(),
      type: entity.type,
      slug: entity.slug,
      title: entity.title,
      description: entity.description,

      searchTokens,
      autocompleteTokens,

      categories: [], // Would map via graph BELONGS_TO relationships in reality
      tags: entity.tags || [],

      popularity: entity.popularity || 0,
      trendingScore: 0, // Calculated dynamically by Trend Propagation
      freshnessScore: 1.0, // Simplification
      qualityScore: 100, // Derived from completeness scoring
      relationshipScore,

      image: entity.image,
      url: entity.url,

      lastIndexedAt: new Date(),
    };

    // In a real system, we'd save this `searchDoc` to Elasticsearch, Algolia, or a dedicated MongoDB 'SearchIndex' collection.
    // For now, we emit an event that the document is ready.
    EventBus.publish('index.updated', { id: searchDoc.id, type: searchDoc.type });
    this.logger.debug(`Successfully indexed ${searchDoc.title}`);

    return searchDoc;
  }
}
