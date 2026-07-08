'use client';

import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface ToolFeaturesProps {
  tags: string[];
}

export function ToolFeatures({ tags }: ToolFeaturesProps) {
  if (!tags || tags.length === 0) return null;

  return (
    <section id="features" className="scroll-mt-24">
      <h2 className="text-2xl font-bold text-foreground mb-6">Capabilities</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tags.map((tag, index) => (
          <div
            key={index}
            className="flex items-center gap-3 bg-muted/50 border border-border/50 rounded-xl p-4 hover:bg-muted transition-colors"
          >
            <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
            <span className="text-sm font-semibold text-foreground truncate">{tag}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
