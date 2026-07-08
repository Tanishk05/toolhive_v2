import { ISearchDocument } from '../SearchDocument';

export interface AutocompleteSuggestion {
  text: string;
  type: 'ENTITY' | 'CATEGORY' | 'TAG' | 'COMPANY';
  score: number;
}

/**
 * Manages prefix-based fast retrieval and trending suggestions.
 * In a real environment, this might interface directly with Redis (Trie) or Elasticsearch edge-n-grams.
 */
export class AutocompleteEngine {
  /**
   * Given a partial string, returns matching suggestions.
   */
  static getSuggestions(prefix: string, index: ISearchDocument[]): AutocompleteSuggestion[] {
    const cleanPrefix = prefix.toLowerCase().trim();
    if (cleanPrefix.length < 2) return [];

    const suggestions = new Map<string, AutocompleteSuggestion>();

    for (const doc of index) {
      // 1. Check if the entity title matches
      if (doc.title.toLowerCase().startsWith(cleanPrefix)) {
        suggestions.set(doc.title, {
          text: doc.title,
          type: 'ENTITY',
          score: doc.popularity + doc.trendingScore * 10,
        });
      }

      // 2. Check tokens (for fast mid-string word matches)
      for (const token of doc.autocompleteTokens) {
        if (token.startsWith(cleanPrefix)) {
          // If we matched a token (like "gpt" inside "Chat GPT"), suggest the full entity name
          if (!suggestions.has(doc.title)) {
            suggestions.set(doc.title, {
              text: doc.title,
              type: 'ENTITY',
              score: doc.popularity,
            });
          }
        }
      }
    }

    return Array.from(suggestions.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Return top 10
  }
}
