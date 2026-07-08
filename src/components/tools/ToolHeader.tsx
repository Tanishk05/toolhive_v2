'use client';

import React from 'react';
import Image from 'next/image';
import { ShieldCheck, ExternalLink, Bookmark, Scale, Share2 } from 'lucide-react';

interface ToolHeaderProps {
  tool: any;
}

export function ToolHeader({ tool }: ToolHeaderProps) {
  return (
    <div className="relative border border-border/50 bg-card rounded-3xl p-6 md:p-10 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-8">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent rounded-3xl pointer-events-none opacity-50" />

      <div className="relative flex items-center gap-6">
        {/* Logo */}
        <div className="w-24 h-24 md:w-32 md:h-32 rounded-3xl bg-muted border-2 border-border/50 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
          {tool.image ? (
            <Image
              src={tool.image}
              alt={tool.title}
              width={128}
              height={128}
              className="object-cover"
            />
          ) : (
            <span className="text-4xl font-bold text-muted-foreground">{tool.title.charAt(0)}</span>
          )}
        </div>

        {/* Title & Metadata */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl md:text-5xl font-black text-foreground tracking-tight">
              {tool.title}
            </h1>
            {tool.metadata?.verified && (
              <span title="Verified by ToolHive">
                <ShieldCheck className="w-8 h-8 text-green-500" />
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            <span className="bg-muted px-3 py-1 rounded-full">{tool.type.replace('_', ' ')}</span>
            {tool.pricing && (
              <span className="bg-green-500/10 text-green-500 px-3 py-1 rounded-full">
                {tool.pricing}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="relative flex flex-wrap items-center gap-3 w-full md:w-auto">
        <button className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-4 rounded-2xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:scale-105">
          <ExternalLink className="w-5 h-5" /> Visit Site
        </button>
        <button
          className="flex items-center justify-center p-4 rounded-2xl border border-border/50 bg-card hover:bg-muted text-foreground transition-colors group"
          title="Save"
        >
          <Bookmark className="w-5 h-5 group-hover:fill-current" />
        </button>
        <button
          className="flex items-center justify-center p-4 rounded-2xl border border-border/50 bg-card hover:bg-muted text-foreground transition-colors group"
          title="Compare"
        >
          <Scale className="w-5 h-5" />
        </button>
        <button
          className="flex items-center justify-center p-4 rounded-2xl border border-border/50 bg-card hover:bg-muted text-foreground transition-colors group"
          title="Share"
        >
          <Share2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
