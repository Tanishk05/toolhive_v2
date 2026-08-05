'use client';

import React from 'react';
import { ObservatoryHero } from '@/components/observatory/ObservatoryHero';
import { LiveStats } from '@/components/observatory/LiveStats';
import { BreakingIntelligence } from '@/components/observatory/BreakingIntelligence';
import { TrendingModels } from '@/components/observatory/TrendingModels';
import { GitHubIntelligence } from '@/components/observatory/GitHubIntelligence';
import { SecurityIntelligence } from '@/components/observatory/SecurityIntelligence';
import { ResearchFeed } from '@/components/observatory/ResearchFeed';
import { MCPEcosystem } from '@/components/observatory/MCPEcosystem';
import { CompanyTracker } from '@/components/observatory/CompanyTracker';

export default function ObservatoryPage() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-[1400px]">
      {/* Hero Section */}
      <ObservatoryHero />

      {/* Live Stats Row */}
      <div className="mb-10">
        <LiveStats />
      </div>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Column — 8/12 */}
        <div className="lg:col-span-8 space-y-8">
          <BreakingIntelligence />
          <ResearchFeed />
          <GitHubIntelligence />
        </div>

        {/* Sidebar — 4/12 */}
        <aside className="lg:col-span-4 space-y-6">
          <SecurityIntelligence />
          <TrendingModels />
          <MCPEcosystem />
          <CompanyTracker />
        </aside>
      </div>
    </div>
  );
}
