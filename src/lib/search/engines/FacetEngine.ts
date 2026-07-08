import { ISearchDocument } from '../SearchDocument';

export interface FacetResult {
  [field: string]: {
    [value: string]: number; // Count of documents matching this facet value
  };
}

/**
 * Dynamically calculates distributions of fields (e.g. Tags, Categories, Pricing) across a result set.
 */
export class FacetEngine {
  static generateFacets(
    documents: ISearchDocument[],
    fields: (keyof ISearchDocument)[]
  ): FacetResult {
    const result: FacetResult = {};

    for (const field of fields) {
      result[field as string] = {};
    }

    for (const doc of documents) {
      for (const field of fields) {
        const value = doc[field];

        if (Array.isArray(value)) {
          for (const item of value) {
            const strItem = String(item).toLowerCase();
            result[field as string][strItem] = (result[field as string][strItem] || 0) + 1;
          }
        } else if (value !== undefined && value !== null) {
          const strValue = String(value).toLowerCase();
          result[field as string][strValue] = (result[field as string][strValue] || 0) + 1;
        }
      }
    }

    return result;
  }
}
