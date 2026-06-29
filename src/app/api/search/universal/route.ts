import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { EntityIndex } from '@/models/EntityIndex';
import { successResponse, errorResponse } from '@/lib/api-response';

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

    // ── Search Mode ──
    const filter: any = { $text: { $search: query } };
    if (mode && mode !== 'ALL') {
      filter.type = mode;
    }

    const results = await EntityIndex.find(filter, { score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' } })
      .limit(limit);

    return successResponse({
      query,
      mode: mode || 'ALL',
      trending: false,
      groups: groupByType(results),
      total: results.length,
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
