'use client';

import React from 'react';
import { ResultCard } from './ResultCard';
import { Sparkles, TrendingUp, Compass, Award } from 'lucide-react';

interface DiscoverySurfaceProps {
  title: string;
  description: string;
  icon: 'trending' | 'new' | 'picks' | 'graph';
  tools: any[];
  onQuickPreview: (slug: string) => void;
  onCompare: (slug: string) => void;
}

export function DiscoverySurface({
  title,
  description,
  icon,
  tools,
  onQuickPreview,
  onCompare,
}: DiscoverySurfaceProps) {
  if (!tools || tools.length === 0) return null;

  const IconMap = {
    trending: TrendingUp,
    new: Sparkles,
    graph: Compass,
    picks: Award,
  };
  const Icon = IconMap[icon];

  return (
    <section className="py-12 border-t border-border/50 first:border-0">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Icon className="w-5 h-5 text-primary" />
            </div>
            {title}
          </h2>
          <p className="text-muted-foreground mt-2">{description}</p>
        </div>
        <button className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
          View All →
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {tools.map((tool) => (
          <ResultCard
            key={tool.slug}
            tool={tool}
            onQuickPreview={onQuickPreview}
            onCompare={onCompare}
          />
        ))}
      </div>
    </section>
  );
}
