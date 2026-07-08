/**
 * Reusable Query Builder to construct complex MongoDB queries
 * without leaking database logic into the API layer.
 */
export class QueryBuilder<T> {
  private query: Record<string, any> = {};

  constructor(initialQuery: Record<string, any> = {}) {
    this.query = { ...initialQuery };
  }

  /**
   * Performs a native text search if a keyword is provided.
   * Requires a text index on the target schema.
   */
  search(keyword?: string) {
    if (keyword && keyword.trim()) {
      this.query.$text = { $search: keyword.trim() };
    }
    return this;
  }

  /**
   * Adds an exact match filter if the value is provided.
   */
  filterBy(field: keyof T | string, value?: any) {
    if (value !== undefined && value !== null && value !== '') {
      (this.query as any)[field as string] = value;
    }
    return this;
  }

  /**
   * Adds an $in operator filter for array matches.
   */
  filterIn(field: keyof T | string, values?: any[]) {
    if (values && values.length > 0) {
      (this.query as any)[field as string] = { $in: values };
    }
    return this;
  }

  /**
   * Adds standard ToolHive publication filters.
   */
  publishedOnly() {
    (this.query as any).status = 'PUBLISHED';
    (this.query as any).isDeleted = false;
    return this;
  }

  /**
   * Filter by a specific nested AI or technical capability.
   */
  requiresCapability(field: string, isRequired: boolean = true) {
    if (isRequired) {
      (this.query as any)[field] = true;
    }
    return this;
  }

  /**
   * Gets the finalized MongoDB query object.
   */
  build(): Record<string, any> {
    return this.query;
  }
}
