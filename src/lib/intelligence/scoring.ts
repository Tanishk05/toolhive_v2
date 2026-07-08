import { ITool } from '@/models/content';

/**
 * Calculates a 0-100 quality/completeness score for a Tool record.
 * Used to prioritize records that need manual admin intervention or AI enrichment.
 */
export class CompletenessScoring {
  static calculate(tool: Partial<ITool>): number {
    let score = 0;

    // Critical fields (40 points max)
    if (tool.name && tool.name.length > 0) score += 10;
    if (tool.website && tool.website.length > 0) score += 10;
    if (tool.shortDescription && tool.shortDescription.length > 20) score += 10;
    if (tool.pricing) score += 10;

    // Assets (20 points max)
    if (tool.logo) score += 10;
    if (tool.images && tool.images.length > 0) score += 10;

    // Taxonomy (15 points max)
    if (tool.primaryCategory) score += 5;
    if (tool.categories && tool.categories.length > 0) score += 5;
    if (tool.tags && tool.tags.length > 2) score += 5;

    // Rich Data (25 points max)
    if (tool.longDescription && tool.longDescription.length > 100) score += 10;
    if (tool.features && tool.features.length > 0) score += 5;
    if (tool.platforms && tool.platforms.length > 0) score += 5;
    if (tool.ai && (tool.ai.supportsLlm || tool.ai.supportsMcp)) score += 5;

    return Math.min(100, Math.max(0, score));
  }
}
