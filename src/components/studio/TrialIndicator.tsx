'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import Link from 'next/link';

interface TrialIndicatorProps {
  toolId: string;
}

export function TrialIndicator({ toolId }: TrialIndicatorProps) {
  const [usage, setUsage] = useState<{ remaining: number; limit: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUsage() {
      try {
        const res = await fetch(`/api/studio/usage?toolId=${toolId}`);
        if (res.ok) {
          const data = await res.json();
          setUsage(data);
        }
      } catch (error) {
        console.error('Failed to fetch usage', error);
      } finally {
        setLoading(false);
      }
    }
    fetchUsage();

    // Listen for custom event to trigger refresh after usage
    const handleRefresh = () => fetchUsage();
    window.addEventListener('toolhive:refresh-usage', handleRefresh);
    return () => window.removeEventListener('toolhive:refresh-usage', handleRefresh);
  }, [toolId]);

  if (loading) {
    return (
      <div className="flex items-center gap-1.5 px-2 py-1 bg-foreground/5 border border-border rounded-md animate-pulse">
        <div className="w-3 h-3 bg-foreground/10 rounded-full" />
        <div className="w-16 h-3 bg-foreground/10 rounded" />
      </div>
    );
  }

  if (!usage) return null;

  const isExhausted = usage.remaining <= 0;

  if (isExhausted) {
    return (
      <Link
        href="/pricing"
        className="flex items-center gap-1.5 px-2.5 py-1 bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30 rounded-md transition-colors shadow-sm"
      >
        <Sparkles className="w-3 h-3" />
        <span className="text-[11px] font-bold">Upgrade to Pro</span>
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-1.5 px-2 py-1 bg-foreground/5 border border-border rounded-md">
      <Sparkles className="w-3 h-3 text-warning/80" />
      <span className="text-[11px] font-medium text-muted-foreground/80">
        <strong className="text-foreground/90">{usage.remaining}</strong> / {usage.limit} Free
        Trials
      </span>
    </div>
  );
}
