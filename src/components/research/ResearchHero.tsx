'use client';

import React from 'react';
import { FlaskConical, Search, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ResearchHero() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-card border border-border/50 p-8 md:p-12 mb-8 isolate">
      {/* Decorative Background */}
      <div className="absolute top-0 right-0 -z-10 w-[600px] h-[600px] bg-primary/10 blur-[120px] rounded-full translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 left-0 -z-10 w-[400px] h-[400px] bg-blue-500/10 blur-[100px] rounded-full -translate-x-1/3 translate-y-1/3" />

      <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6">
            <FlaskConical className="w-4 h-4" />
            <span>AI Research Observatory</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight mb-6">
            The Frontier of <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">
              Intelligence Research
            </span>
          </h1>

          <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-xl">
            Discover, track, and integrate the latest breakthrough papers in AI, machine learning,
            and neural architectures. Curated for builders and researchers.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by topic, author, or arXiv ID..."
                className="pl-9 h-12 bg-background/50 backdrop-blur-sm border-border/50 focus-visible:ring-primary"
              />
            </div>
            <Button size="lg" className="h-12 px-6">
              Search <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>

        {/* Stats / Highlight Box */}
        <div className="hidden lg:flex flex-col gap-4 min-w-[280px]">
          <div className="bg-background/40 backdrop-blur-md rounded-2xl p-6 border border-border/50 shadow-xl">
            <div className="text-sm font-medium text-muted-foreground mb-1">Indexed Papers</div>
            <div className="text-4xl font-black">12,400+</div>
            <div className="text-sm text-green-500 mt-2 flex items-center gap-1 font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Updated 20 mins ago
            </div>
          </div>

          <div className="bg-background/40 backdrop-blur-md rounded-2xl p-6 border border-border/50 shadow-xl">
            <div className="text-sm font-medium text-muted-foreground mb-1">Trending Topic</div>
            <div className="text-xl font-bold text-primary">Chain-of-Thought</div>
            <div className="text-sm text-muted-foreground mt-1">45 new papers this week</div>
          </div>
        </div>
      </div>
    </div>
  );
}
