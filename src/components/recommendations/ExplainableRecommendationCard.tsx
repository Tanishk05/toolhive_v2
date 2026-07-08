'use client';

import React from 'react';
import { Sparkles, Info } from 'lucide-react';
import { ResultCard } from '../discovery/ResultCard';

interface ExplainableRecommendationCardProps {
  recommendation: {
    tool: any;
    reason: string;
    confidence: number;
  };
}

export function ExplainableRecommendationCard({
  recommendation,
}: ExplainableRecommendationCardProps) {
  const { tool, reason, confidence } = recommendation;

  return (
    <div className="relative group/rec h-full flex flex-col">
      {/* Explainability Badge (Slides up slightly on hover) */}
      <div className="absolute -top-4 left-4 right-4 z-10 transition-transform duration-300 transform group-hover/rec:-translate-y-2">
        <div className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg flex items-center justify-between border border-primary/20 backdrop-blur-md">
          <div className="flex items-center gap-1.5 truncate">
            <Sparkles className="w-3 h-3 shrink-0" />
            <span className="truncate">{reason}</span>
          </div>
          {confidence > 0.8 && (
            <div
              className="flex items-center gap-1 ml-2 shrink-0 bg-primary-foreground/20 px-1.5 py-0.5 rounded-full"
              title="High Confidence Match"
            >
              <span className="text-[10px] uppercase tracking-wide">High Match</span>
            </div>
          )}
        </div>
      </div>

      {/* Wrapping the standard ResultCard */}
      <div className="pt-2 flex-1 flex flex-col">
        <ResultCard
          tool={{
            slug: tool.slug,
            title: tool.title,
            description: tool.description,
            image: tool.image,
            type: tool.type || 'TOOL',
            tags: tool.tags,
            verified: tool.metadata?.verified,
            popularity: tool.popularity,
          }}
          onQuickPreview={() => {}}
          onCompare={() => {}}
        />
      </div>
    </div>
  );
}
