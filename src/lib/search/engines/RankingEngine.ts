import { ISearchDocument } from '../SearchDocument';
import { ParsedQuery } from './QueryParser';

export interface RankedDocument extends ISearchDocument {
  relevanceScore: number;
}

/**
 * Calculates the final relevance score by combining text match algorithms with internal Graph Intelligence signals.
 */
export class RankingEngine {
  /**
   * Scores an array of documents against a parsed query.
   */
  static scoreAndRank(documents: ISearchDocument[], query: ParsedQuery): RankedDocument[] {
    const rankedDocs: RankedDocument[] = [];

    for (const doc of documents) {
      // 1. Text Match Score
      let textScore = 0;

      // Exact Matches
      for (const must of query.mustMatch) {
        if (
          doc.title.toLowerCase().includes(must) ||
          doc.description?.toLowerCase().includes(must)
        ) {
          textScore += 100;
        }
      }

      // Token Matches
      for (const token of query.shouldMatch) {
        if (doc.searchTokens.includes(token)) {
          textScore += 10;
        } else if (doc.autocompleteTokens.includes(token)) {
          textScore += 2; // Partial prefix match is worth less
        }
      }

      // If there are search terms but no text matches, the base text score is 0.
      // If no query terms, text score is neutral.
      if ((query.mustMatch.length > 0 || query.shouldMatch.length > 0) && textScore === 0) {
        // Technically this shouldn't be reached if we pre-filtered the DB query, but for safety:
        continue;
      }

      // 2. Intelligence Signals
      const popularityScore = Math.min(doc.popularity, 100) * 0.5; // Cap influence
      const freshnessScore = doc.freshnessScore * 20; // 0-1 scale * 20
      const qualityScore = doc.qualityScore * 0.3; // 0-100 scale * 0.3
      const trendingScore = doc.trendingScore * 50; // Fast impact

      const signalScore = popularityScore + freshnessScore + qualityScore + trendingScore;

      // 3. Final Relevance
      // Formula weights exact text match highest, but heavily uses intelligence signals to break ties.
      const relevanceScore = textScore + signalScore;

      rankedDocs.push({
        ...doc,
        relevanceScore,
      });
    }

    // Sort descending by relevance
    return rankedDocs.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }
}
