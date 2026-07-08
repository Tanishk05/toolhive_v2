import { TokenizationEngine } from './TokenizationEngine';
import { SynonymEngine } from './SynonymEngine';

export interface ParsedQuery {
  raw: string;
  mustMatch: string[]; // Tokens from quoted strings e.g., "AI Agent"
  shouldMatch: string[]; // Standard search tokens
  mustNotMatch: string[]; // Tokens prefixed with - e.g., -mobile
  filters: Record<string, string[]>; // e.g., pricing:free -> { pricing: ['free'] }
}

/**
 * Parses a raw user search string into a structured AST-like object.
 */
export class QueryParser {
  static parse(rawQuery: string): ParsedQuery {
    const result: ParsedQuery = {
      raw: rawQuery,
      mustMatch: [],
      shouldMatch: [],
      mustNotMatch: [],
      filters: {},
    };

    if (!rawQuery || rawQuery.trim() === '') {
      return result;
    }

    let query = rawQuery;

    // 1. Extract Exact Matches (Quoted strings)
    const quoteRegex = /"([^"]+)"/g;
    let match;
    while ((match = quoteRegex.exec(query)) !== null) {
      result.mustMatch.push(match[1].toLowerCase());
    }
    query = query.replace(quoteRegex, ''); // Remove quotes from query

    // 2. Extract Filters (e.g., pricing:free, platform:ios)
    const filterRegex = /([a-zA-Z0-9]+):([a-zA-Z0-9_-]+)/g;
    while ((match = filterRegex.exec(query)) !== null) {
      const field = match[1].toLowerCase();
      const value = match[2].toLowerCase();

      if (!result.filters[field]) {
        result.filters[field] = [];
      }
      result.filters[field].push(value);
    }
    query = query.replace(filterRegex, ''); // Remove filters from query

    // 3. Extract Negations (e.g., -mobile)
    const negationRegex = /(?:^|\s)-([a-zA-Z0-9]+)/g;
    while ((match = negationRegex.exec(query)) !== null) {
      result.mustNotMatch.push(match[1].toLowerCase());
    }
    query = query.replace(negationRegex, '');

    // 4. Extract Remaining Tokens (Should Match)
    let baseTokens = TokenizationEngine.tokenize(query);

    // 5. Expand Synonyms
    baseTokens = SynonymEngine.expandTokens(baseTokens);

    result.shouldMatch = baseTokens;

    return result;
  }
}
