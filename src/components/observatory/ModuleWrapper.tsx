'use client';

import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ModuleWrapperProps {
  title: string;
  icon: React.ReactNode;
  viewAllHref?: string;
  children: React.ReactNode;
  isLoading?: boolean;
  error?: string | null;
  lastUpdated?: string;
  onRetry?: () => void;
  className?: string;
}

/**
 * Generic wrapper for all Observatory dashboard modules.
 * Provides: title bar, loading skeleton, error state with retry, and last-updated footer.
 */
export function ModuleWrapper({
  title,
  icon,
  viewAllHref,
  children,
  isLoading,
  error,
  lastUpdated,
  onRetry,
  className = '',
}: ModuleWrapperProps) {
  return (
    <section className={`obs-module obs-animate-in ${className}`}>
      {/* Header */}
      <div className="obs-module-header">
        <h2 className="obs-module-title">
          {icon}
          {title}
        </h2>
        {viewAllHref && (
          <a href={viewAllHref} className="obs-module-link">
            View all →
          </a>
        )}
      </div>

      {/* Content */}
      {error ? (
        <div className="obs-error">
          <AlertCircle size={20} />
          <p>{error}</p>
          {onRetry && (
            <button onClick={onRetry} className="obs-error-retry">
              <RefreshCw size={14} className="inline mr-1" />
              Retry
            </button>
          )}
          {lastUpdated && (
            <p className="text-xs opacity-60">
              Last updated: {new Date(lastUpdated).toLocaleTimeString()}
            </p>
          )}
        </div>
      ) : (
        children
      )}

      {/* Footer timestamp */}
      {!error && lastUpdated && (
        <div className="flex items-center justify-end gap-1.5 pt-1">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 obs-pulse" />
          <span className="text-[0.6875rem] text-muted-foreground">
            Updated {formatTimeAgo(lastUpdated)}
          </span>
        </div>
      )}
    </section>
  );
}

/** Skeleton placeholder for module content */
export function ModuleSkeleton({
  rows = 3,
  type = 'card',
}: {
  rows?: number;
  type?: 'card' | 'list' | 'stat' | 'compact';
}) {
  if (type === 'stat') {
    return (
      <div className="obs-stats-grid">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="obs-stat-card">
            <div className="obs-skeleton w-8 h-8 rounded-lg" />
            <div className="obs-skeleton w-16 h-6 mt-1" />
            <div className="obs-skeleton w-20 h-3 mt-1" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'compact') {
    return (
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-3">
            <div className="obs-skeleton w-8 h-8 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-1.5">
              <div className="obs-skeleton h-4 w-3/4" />
              <div className="obs-skeleton h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-3 obs-card">
            <div className="flex-1 space-y-2">
              <div className="obs-skeleton h-4 w-5/6" />
              <div className="obs-skeleton h-3 w-2/3" />
            </div>
            <div className="obs-skeleton w-12 h-5 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  // Default: card skeleton
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="obs-card space-y-3">
          <div className="flex items-center gap-2">
            <div className="obs-skeleton w-20 h-5 rounded-full" />
            <div className="obs-skeleton w-14 h-4" />
          </div>
          <div className="obs-skeleton h-5 w-full" />
          <div className="obs-skeleton h-4 w-4/5" />
          <div className="flex gap-2">
            <div className="obs-skeleton w-14 h-5 rounded-full" />
            <div className="obs-skeleton w-16 h-5 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function formatTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
