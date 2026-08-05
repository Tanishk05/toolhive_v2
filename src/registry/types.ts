export type EntityType = 'TOOL' | 'AGENT' | 'MCP' | 'WORKFLOW' | 'STUDIO';
export type VisibilityStatus =
  | 'VISIBLE'
  | 'HIDDEN'
  | 'MAINTENANCE'
  | 'COMING_SOON'
  | 'BETA'
  | 'EXPERIMENTAL';

export interface RegistryCategory {
  id: string; // e.g. "writing"
  name: string;
  description: string;
  icon: string; // lucide icon name
}

export interface RegistryItem {
  id: string; // 24-character hex string (acts as a MongoDB ObjectId for legacy relationships)
  slug: string;
  type: EntityType;
  name: string;
  shortDescription: string;
  description: string;
  logo: string;
  icon: string; // lucide icon name fallback

  // Categorization
  categoryId: string; // references RegistryCategory.id
  tags: string[];

  // Commercials
  pricing: 'FREE' | 'FREEMIUM' | 'PAID' | 'ENTERPRISE' | 'OPEN_SOURCE' | 'CUSTOM';
  pricingUrl?: string;

  // Status & Visibility Defaults
  defaultVisibility: VisibilityStatus;
  isFeatured: boolean;
  order: number;

  // Custom Overrides
  isToolHiveOriginal?: boolean;
  routeOverride?: string;

  // Links
  websiteUrl?: string;
  githubUrl?: string;
  docsUrl?: string;

  // SEO & Discoverability
  searchKeywords: string[];

  // Dates
  createdAt: Date;
  updatedAt: Date;
}
