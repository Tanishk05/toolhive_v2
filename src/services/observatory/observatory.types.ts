// src/services/observatory/observatory.types.ts
// Shared interfaces for all Observatory intelligence modules.

// ─── Generic Module Wrapper ─────────────────────────────────────────────────

export interface ObservatoryModule<T> {
  data: T;
  source: 'live' | 'cached' | 'fallback';
  lastUpdated: string; // ISO timestamp
  error?: string;
}

// ─── Live Stats ─────────────────────────────────────────────────────────────

export interface ObservatoryStat {
  key: string;
  label: string;
  value: number;
  icon: string; // lucide icon name
  color: string; // tailwind color class
  trend?: {
    direction: 'up' | 'down' | 'stable';
    value: number; // percentage or absolute change
    period: string; // e.g. '24h', '7d'
  };
}

export interface ObservatoryStats {
  stats: ObservatoryStat[];
  generatedAt: string;
}

// ─── Breaking Intelligence (News) ──────────────────────────────────────────

export interface IntelligenceArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  source: string;
  sourceUrl: string;
  author?: string;
  publishedAt: string;
  categories: string[];
  topics: string[];
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
  importance: number; // 1-10
  trustScore: number; // 0-100
  readingTimeMinutes?: number;
  coverImage?: string;

  aiDigest?: {
    keyTakeaways: string[];
    affectedEcosystem: string[];
    recommendedActions: string[];
  };

  relatedEntities: {
    id: string;
    type: string;
    name: string;
  }[];
}

// ─── Trending Models ────────────────────────────────────────────────────────

export interface TrendingModel {
  id: string;
  name: string;
  author: string;
  pipelineTag?: string;
  downloads: number;
  likes: number;
  trendingScore?: number;
  lastModified: string;
  tags: string[];
  isOpenSource: boolean;
  license?: string;
  provider: string; // Derived from author/org
  libraryName?: string;
  url: string;
}

// ─── GitHub Intelligence ────────────────────────────────────────────────────

export interface TrendingRepository {
  id: string;
  fullName: string;
  owner: string;
  name: string;
  description?: string;
  url: string;
  stars: number;
  forks: number;
  openIssues: number;
  watchers: number;
  language?: string;
  license?: string;
  topics: string[];
  createdAt: string;
  updatedAt: string;
  pushedAt: string;
  starsToday?: number;
  starsThisWeek?: number;
  detectedType?: string;
}

// ─── Security Intelligence ──────────────────────────────────────────────────

export interface SecurityAlert {
  id: string;
  cveId?: string;
  ghsaId?: string;
  title: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  cvssScore?: number;
  affectedPackages: {
    ecosystem: string;
    name: string;
    vulnerableVersions?: string;
    patchedVersions?: string;
  }[];
  patchAvailable: boolean;
  publishedAt: string;
  updatedAt?: string;
  source: 'github' | 'osv' | 'internal';
  references: string[];
}

// ─── Research Feed ──────────────────────────────────────────────────────────

export interface ResearchItem {
  id: string;
  title: string;
  authors: string[];
  institution?: string;
  abstract: string;
  publishedAt: string;
  updatedAt?: string;
  arxivId?: string;
  doi?: string;
  paperUrl: string;
  categories: string[];
  citationCount?: number;
  codeUrl?: string;
  hasCode: boolean;
  pdfUrl?: string;
  source: 'arxiv' | 'internal';
}

// ─── MCP Ecosystem ──────────────────────────────────────────────────────────

export interface MCPServerItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  version: string;
  transports: string[];
  language: string;
  capabilities: string[];
  toolCount: number;
  status: 'ALPHA' | 'BETA' | 'STABLE' | 'LTS' | 'DEPRECATED';
  provenance: string;
  createdAt: string;
}

// ─── Company Intelligence ───────────────────────────────────────────────────

export interface CompanyIntel {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  website?: string;
  description?: string;
  country?: string;
  isVerified: boolean;
  socialLinks: {
    twitter?: string;
    github?: string;
    linkedin?: string;
    discord?: string;
  };
  metrics: {
    newsCount: number;
    modelCount: number;
    repoCount: number;
    agentCount: number;
  };
}
