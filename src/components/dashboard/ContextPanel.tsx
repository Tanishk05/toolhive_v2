'use client';

import * as React from 'react';
import Link from 'next/link';
import { Sparkles, Calendar, Zap, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ContextPanel({ user }: { user: any }) {
  // In a real implementation, this would fetch personalized recommendations
  // via SWR or Server Actions. For Phase 7, we'll implement a clean static
  // structure that acts as the placeholder until data is wired up in the feed.

  return (
    <div className="flex h-full flex-col p-6 overflow-y-auto custom-scrollbar">
      {/* Onboarding / Status Card */}
      <div className="mb-8 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-500/10 p-5 border border-primary/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Sparkles className="h-24 w-24" />
        </div>
        <div className="relative z-10">
          <h3 className="font-semibold text-lg mb-1">Welcome to Workspace</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Your personal AI operating system is ready. Start building your perfect stack.
          </p>
          <Button
            size="sm"
            className="w-full bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30"
          >
            Complete Profile
          </Button>
        </div>
      </div>

      {/* Today's Agenda / Recommendations */}
      <div className="mb-8">
        <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
          <Calendar className="h-4 w-4" /> Today
        </h4>
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-accent/50 border border-border/50 hover:bg-accent cursor-pointer transition-colors">
            <h5 className="font-medium text-sm mb-1 text-primary flex items-center gap-1">
              <Zap className="h-3 w-3" /> Trending Workflows
            </h5>
            <p className="text-xs text-muted-foreground">
              3 new automation guides match your interests.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-accent/50 border border-border/50 hover:bg-accent cursor-pointer transition-colors">
            <h5 className="font-medium text-sm mb-1">Saved Items Update</h5>
            <p className="text-xs text-muted-foreground">
              2 tools in your "Marketing Stack" received major updates.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div>
        <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">
          Quick Links
        </h4>
        <ul className="space-y-1">
          <li>
            <Link
              href="/discover"
              className="flex items-center justify-between p-2 rounded-lg hover:bg-accent text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Explore Ecosystem <ChevronRight className="h-4 w-4" />
            </Link>
          </li>
          <li>
            <Link
              href="/dashboard/collections"
              className="flex items-center justify-between p-2 rounded-lg hover:bg-accent text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Manage Collections <ChevronRight className="h-4 w-4" />
            </Link>
          </li>
          <li>
            <Link
              href="/dashboard/settings"
              className="flex items-center justify-between p-2 rounded-lg hover:bg-accent text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Preferences <ChevronRight className="h-4 w-4" />
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
