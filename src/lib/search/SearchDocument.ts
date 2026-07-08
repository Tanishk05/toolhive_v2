import { EntityType } from '@/models/EntityIndex';

export interface ISearchDocument {
  // Identity
  id: string; // Original database ID (MongoDB ObjectId)
  type: EntityType;
  slug: string;

  // Text Content (For exact/partial match and highlighting)
  title: string;
  description?: string;

  // Normalized Search Tokens (For fast index lookups)
  searchTokens: string[];
  autocompleteTokens: string[];

  // Facets / Filtering
  categories: string[];
  tags: string[];
  features?: string[];
  platforms?: string[];
  pricing?: string;
  companySlug?: string;
  industries?: string[];

  // Ranking Signals
  popularity: number;
  trendingScore: number;
  freshnessScore: number;
  qualityScore: number;
  relationshipScore: number;

  // UI Display optimization
  image?: string;
  url?: string;

  // Metadata
  lastIndexedAt: Date;
}
