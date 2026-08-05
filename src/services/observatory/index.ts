// src/services/observatory/index.ts
// Barrel export for all Observatory services.

export { StatsService } from './stats.service';
export { NewsService } from './news.service';
export { HuggingFaceService } from './huggingface.service';
export { GitHubService } from './github.service';
export { SecurityService } from './security.service';
export { ResearchService } from './research.service';
export { MCPService } from './mcp.service';
export { CompaniesService } from './companies.service';

// Types
export type {
  ObservatoryModule,
  ObservatoryStat,
  ObservatoryStats,
  IntelligenceArticle,
  TrendingModel,
  TrendingRepository,
  SecurityAlert,
  ResearchItem,
  MCPServerItem,
  CompanyIntel,
} from './observatory.types';
