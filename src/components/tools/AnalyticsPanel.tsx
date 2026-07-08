'use client';

import React from 'react';
import { BarChart3, TrendingUp, Star } from 'lucide-react';

interface AnalyticsPanelProps {
  popularity?: number;
  qualityScore?: number;
}

export function AnalyticsPanel({ popularity = 0, qualityScore = 0 }: AnalyticsPanelProps) {
  return (
    <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
      <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-6">
        Platform Metrics
      </h3>

      <div className="space-y-6">
        {/* Quality Score */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-medium">Quality Score</span>
            </div>
            <span className="text-sm font-bold text-foreground">{qualityScore}/100</span>
          </div>
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-yellow-500 rounded-full"
              style={{ width: `${qualityScore}%` }}
            />
          </div>
        </div>

        {/* Popularity */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <BarChart3 className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium">Global Popularity</span>
            </div>
            <span className="text-sm font-bold text-foreground">{popularity.toLocaleString()}</span>
          </div>
        </div>

        {/* Trending Status */}
        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-start gap-3">
          <TrendingUp className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-green-500">Trending Top 5%</h4>
            <p className="text-xs text-green-500/80 mt-1">
              This tool is experiencing rapid growth in the ecosystem this week.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
