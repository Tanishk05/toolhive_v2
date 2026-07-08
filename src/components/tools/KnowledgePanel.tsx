'use client';

import React from 'react';
import { Info, Code, Key, Globe, FileCode } from 'lucide-react';

interface KnowledgePanelProps {
  tool: any;
}

export function KnowledgePanel({ tool }: KnowledgePanelProps) {
  // In a full implementation, these would be extracted dynamically from Knowledge Graph edges
  const facts = [
    { label: 'Category', value: tool.type.replace('_', ' '), icon: Info },
    { label: 'Open Source', value: tool.metadata?.openSource ? 'Yes' : 'No', icon: Code },
    { label: 'API Available', value: tool.metadata?.apiAvailable ? 'Yes' : 'Unknown', icon: Key },
    { label: 'Platform', value: 'Web, Mac, Windows', icon: Globe }, // Mocked example
    { label: 'Developer', value: tool.metadata?.company || 'Independent', icon: FileCode },
  ];

  return (
    <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
      <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-6">
        Knowledge Panel
      </h3>
      <div className="space-y-4">
        {facts.map((fact, i) => {
          const Icon = fact.icon;
          return (
            <div
              key={i}
              className="flex items-center justify-between py-2 border-b border-border/50 last:border-0 last:pb-0"
            >
              <div className="flex items-center gap-3 text-muted-foreground">
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{fact.label}</span>
              </div>
              <span className="text-sm font-semibold text-foreground text-right">{fact.value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
