'use client';

import React, { useState } from 'react';
import { History, Save, Share, Play, MoreHorizontal, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { TrialIndicator } from './TrialIndicator';

interface StudioHeaderProps {
  projectName?: string;
  version?: string;
  lastSaved?: string;
  breadcrumbs?: { label: string; href?: string }[];
  onSave?: (name: string) => void;
  onShare?: () => void;
  onRun?: () => void;
  onVersionHistory?: () => void;
}

export function StudioHeader({
  projectName = 'Draft Architecture',
  version = 'V1.0',
  lastSaved = 'just now',
  breadcrumbs = [],
  onSave,
  onShare,
  onRun,
  onVersionHistory,
}: StudioHeaderProps) {
  const [title, setTitle] = useState(projectName);

  return (
    <header className="h-14 border-b border-border bg-background hidden md:flex items-center justify-between px-4 shrink-0 relative z-30">
      {/* Left Context */}
      <div className="flex items-center gap-3">
        <button className="md:hidden p-1.5 text-muted-foreground/70 hover:text-foreground hover:bg-foreground/5 rounded-md transition-colors">
          <MoreHorizontal className="w-5 h-5" />
        </button>

        {breadcrumbs.length > 0 && (
          <div className="hidden md:flex items-center gap-2 text-[13px] font-medium text-muted-foreground/60 mr-2">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={idx}>
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-foreground transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span>{crumb.label}</span>
                )}
                {idx < breadcrumbs.length - 1 && <span className="text-foreground/10">/</span>}
              </React.Fragment>
            ))}
            <span className="text-foreground/10">/</span>
          </div>
        )}

        <div className="flex items-center gap-2 group relative">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => onSave?.(title)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              }
            }}
            className="bg-transparent text-[14px] font-semibold text-foreground/90 w-auto min-w-[120px] max-w-[200px] outline-none hover:bg-foreground/5 focus:bg-foreground/5 px-2 py-1 rounded-md transition-all border border-transparent focus:border-foreground/10"
          />
          <span className="bg-foreground/5 text-muted-foreground text-[10px] px-1.5 py-0.5 rounded border border-border font-bold uppercase tracking-wider hidden sm:inline-block">
            {version}
          </span>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-1">
        <TrialIndicator toolId="ai-stack-builder" />

        <div className="hidden sm:flex items-center gap-1.5 mr-3 ml-3 text-muted-foreground/50 bg-foreground/5 px-2 py-1 rounded-md border border-border">
          <CheckCircle2 className="w-3 h-3 text-success/80" />
          <span className="text-[11px] font-medium">Saved {lastSaved}</span>
        </div>

        <div className="h-4 w-px bg-foreground/10 mx-1 hidden sm:block" />

        <button
          onClick={onVersionHistory}
          className="p-1.5 text-muted-foreground/60 hover:text-foreground hover:bg-foreground/5 rounded-md transition-colors"
          title="Version History"
        >
          <History className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-foreground/10 mx-1 hidden sm:block" />

        <button
          onClick={onShare}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-foreground bg-foreground/5 hover:bg-foreground/10 border border-border rounded-md transition-colors ml-1 hidden sm:flex"
        >
          <Share className="w-3.5 h-3.5 text-muted-foreground/70" /> Share
        </button>
        <button
          onClick={onRun}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground text-[13px] font-medium rounded-md hover:bg-primary/90 transition-colors ml-1 shadow-sm"
        >
          <Play className="w-3.5 h-3.5" /> Run
        </button>
      </div>
    </header>
  );
}
