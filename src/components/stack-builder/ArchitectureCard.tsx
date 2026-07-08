import React from 'react';
import Link from 'next/link';
import { Layers, ArrowRight } from 'lucide-react';
import { IStackTool } from '@/models/AIStack';

export function ArchitectureCard({ tool }: { tool: IStackTool }) {
  return (
    <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="text-xs font-bold text-primary uppercase tracking-wider bg-primary/10 px-3 py-1 rounded-full">
            {tool.role}
          </span>
          <h3 className="text-xl font-bold mt-3 text-foreground">{tool.toolName}</h3>
        </div>
        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center border border-border/50">
          <Layers className="w-6 h-6 text-muted-foreground" />
        </div>
      </div>

      <p className="text-muted-foreground text-sm mb-6 leading-relaxed">{tool.reasoning}</p>

      {tool.alternatives && tool.alternatives.length > 0 && (
        <div className="mb-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Alternatives Considered
          </p>
          <div className="flex flex-wrap gap-2">
            {tool.alternatives.map((alt, i) => (
              <span
                key={i}
                className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-md border border-border/50"
              >
                {alt}
              </span>
            ))}
          </div>
        </div>
      )}

      {tool.entityId && (
        <Link
          href={`/tools/${tool.entityId}`} // Adjust depending on if you link by slug or ID. Ideally you'd populate the slug from entityIndex.
          className="inline-flex items-center text-sm font-bold text-primary hover:text-primary/80 transition-colors mt-auto"
        >
          View Full Profile <ArrowRight className="w-4 h-4 ml-1" />
        </Link>
      )}
    </div>
  );
}
