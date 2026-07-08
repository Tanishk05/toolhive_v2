import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { EntityIndex } from '@/models/EntityIndex';
import { successResponse, errorResponse } from '@/lib/api-response';
import { QueryParser } from '@/lib/search/engines/QueryParser';
import { RankingEngine } from '@/lib/search/engines/RankingEngine';
import { FacetEngine } from '@/lib/search/engines/FacetEngine';
import { TokenizationEngine } from '@/lib/search/engines/TokenizationEngine';
import { IndexPipeline } from '@/lib/search/IndexPipeline';
import { ISearchDocument } from '@/lib/search/SearchDocument';

// All searchable entity types and their display labels
const TYPE_LABELS: Record<string, string> = {
  TOOL: 'Tools',
  AGENT: 'Agents',
  MCP_SERVER: 'MCP Servers',
  BLUEPRINT: 'Blueprints',
  PROMPT: 'Prompts',
  WORKFLOW: 'Workflows',
  TEMPLATE: 'Templates',
  PACK: 'Prompt Packs',
  MODEL: 'Models',
  API: 'APIs',
  COMPANY: 'Companies',
  DEVELOPER: 'Developers',
  ORGANIZATION: 'Organizations',
  PROJECT: 'Projects',
  POST: 'Community',
  COLLECTION: 'Collections',
};

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const limit = parseInt(searchParams.get('limit') || '24', 10);
    const mode = searchParams.get('mode'); // Optional: filter to a specific type
    const trending = searchParams.get('trending'); // If 'true', return trending entities

    // ── Trending Mode (no query required) ──
    if (trending === 'true' || !query) {
      const filter: any = {};
      if (mode && mode !== 'ALL') filter.type = mode;

      const trendingResults = await EntityIndex.find(filter).sort({ createdAt: -1 }).limit(limit);

      return successResponse({
        query: null,
        mode: mode || 'ALL',
        trending: true,
        groups: groupByType(trendingResults),
        total: trendingResults.length,
      });
    }

    // ── Search Mode (Powered by Enterprise Retrieval Engine) ──
    // 1. Parse Query
    const parsedQuery = QueryParser.parse(query || '');

    // 2. Fetch Raw Documents (In production, this would query Elasticsearch. Here we fetch and map dynamically)
    const rawFilter: any = {};
    if (mode && mode !== 'ALL') rawFilter.type = mode;

    // We fetch a larger pool to rank in-memory for this implementation
    const rawEntities = await EntityIndex.find(rawFilter).limit(500).lean().exec();

    // 3. Map to ISearchDocument
    const pipeline = new IndexPipeline();
    const searchDocs: ISearchDocument[] = [];
    for (const entity of rawEntities) {
      // In a real system, the IndexPipeline would pre-compute and store these in a SearchIndex collection.
      // For this API, we will map them on the fly (or mock the indexed version) for demonstration of the Architecture.
      searchDocs.push({
        id: entity._id.toString(),
        type: entity.type,
        slug: entity.slug,
        title: entity.title,
        description: entity.description,
        searchTokens: TokenizationEngine.tokenize(
          `${entity.title} ${entity.description || ''} ${(entity.tags || []).join(' ')}`
        ),
        autocompleteTokens: TokenizationEngine.generateAutocompleteTokens(entity.title),
        categories: [],
        tags: entity.tags || [],
        popularity: entity.popularity || 0,
        trendingScore: 0,
        freshnessScore: 1.0,
        qualityScore: 100,
        relationshipScore: 0,
        image: entity.image,
        url: entity.url,
        lastIndexedAt: new Date(),
      });
    }

    // 4. Rank and Filter
    let rankedResults = RankingEngine.scoreAndRank(searchDocs, parsedQuery);

    // Apply limit
    rankedResults = rankedResults.slice(0, limit);

    // 5. Generate Facets
    const facets = FacetEngine.generateFacets(rankedResults, ['type', 'tags']);

    return successResponse({
      query,
      mode: mode || 'ALL',
      trending: false,
      groups: groupByType(rankedResults),
      facets,
      total: rankedResults.length,
    });
  } catch (error) {
    return errorResponse('Universal search failed', error);
  }
}

/**
 * Group flat EntityIndex results by their type for the frontend to render categorized sections.
 */
function groupByType(results: any[]) {
  const groups: Record<string, { label: string; items: any[] }> = {};

  for (const item of results) {
    const type = item.type || 'TOOL';
    if (!groups[type]) {
      groups[type] = {
        label: TYPE_LABELS[type] || type,
        items: [],
      };
    }
    groups[type].items.push(item);
  }

  return groups;
}
