// src/lib/stack-builder/engine.ts

export type AppType =
  | 'SaaS'
  | 'Agent'
  | 'RAG'
  | 'Chatbot'
  | 'Analytics'
  | 'Healthcare'
  | 'Marketplace'
  | 'Mobile';

export interface StackState {
  appType: AppType | null;
  budget: string;
  teamSize: string;
  expertise: string;
  specialRequirements: string[];
}

export interface ArchitectureNode {
  id: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'AI' | 'Infrastructure' | 'Monitoring';
  name: string;
  description: string;
  costEstimate: number;
}

export interface StackMetrics {
  cost: number;
  savings: number;
  enterpriseCost: number;
  openSourceCost: number;
  complexity: number;
  scalability: number;
  maintainability: number;
  security: number;
}
