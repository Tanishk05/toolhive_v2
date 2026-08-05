import React from 'react';

interface RoadmapPhase {
  phase: string;
  description: string;
  estimatedWeeks: number;
}

export function RoadmapTimeline({ phases }: { phases: RoadmapPhase[] }) {
  if (!phases || phases.length === 0) return null;

  return (
    <div className="relative pl-6 space-y-6 before:absolute before:inset-y-2 before:left-[27px] before:w-[2px] before:bg-foreground/5">
      {phases.map((item, index) => (
        <div key={index} className="relative flex items-start gap-8 group">
          {/* Timeline Dot */}
          <div className="absolute -left-[35px] top-4 w-4 h-4 rounded-full bg-background border-[3px] border-primary group-hover:scale-125 transition-transform" />

          <div className="flex-1 bg-foreground/[0.02] border border-border group-hover:border-foreground/10 rounded-2xl p-6 transition-all group-hover:bg-foreground/5 group-hover:-translate-y-0.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2">
              <h4 className="text-[15px] font-semibold text-foreground/90 tracking-tight">
                Phase {index + 1}: {item.phase}
              </h4>
              <span className="text-[10px] font-bold bg-foreground/5 text-muted-foreground/70 px-2 py-1 rounded border border-border uppercase tracking-widest">
                Est: {item.estimatedWeeks} Weeks
              </span>
            </div>
            <p className="text-[13px] text-muted-foreground/80 leading-relaxed">
              {item.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
