'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { TrendingUp, Star, GitFork as ForkIcon, ExternalLink } from 'lucide-react';
import { ModuleWrapper, ModuleSkeleton } from './ModuleWrapper';
import type { TrendingRepository } from '@/services/observatory/observatory.types';

// GitHub language colors
const LANG_COLORS: Record<string, string> = {
  Python: '#3572a5',
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Rust: '#dea584',
  Go: '#00add8',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  Kotlin: '#a97bff',
  Swift: '#f05138',
  Ruby: '#701516',
  Jupyter: '#da5b0b',
  'Jupyter Notebook': '#da5b0b',
  Shell: '#89e051',
  Dockerfile: '#384d54',
};

function formatStars(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export function GitHubIntelligence() {
  const [repos, setRepos] = useState<TrendingRepository[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchRepos = useCallback(async () => {
    try {
      const res = await fetch('/api/observatory/github?limit=8');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setRepos(json.data || []);
      setLastUpdated(new Date().toISOString());
      setError(null);
    } catch {
      setError('Unable to load trending repositories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRepos();
    const interval = setInterval(fetchRepos, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchRepos]);

  return (
    <ModuleWrapper
      title="GitHub Intelligence"
      icon={<TrendingUp size={18} className="text-orange-500" />}
      isLoading={loading}
      error={error}
      lastUpdated={lastUpdated}
      onRetry={fetchRepos}
    >
      {loading ? (
        <ModuleSkeleton rows={6} type="list" />
      ) : repos.length === 0 ? (
        <div className="obs-error">
          <p>No trending repositories found.</p>
        </div>
      ) : (
        <div className="space-y-1 obs-stagger">
          {repos.map((repo) => (
            <a
              key={repo.id}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors group"
            >
              {/* Language dot */}
              <div
                className="obs-lang-dot mt-1.5 flex-shrink-0"
                style={{
                  backgroundColor: (repo.language && LANG_COLORS[repo.language]) || '#8b949e',
                }}
                title={repo.language || 'Unknown'}
              />

              <div className="flex-1 min-w-0">
                {/* Repo name */}
                <p className="text-sm font-bold font-mono truncate group-hover:text-indigo-500 transition-colors">
                  {repo.fullName}
                </p>

                {/* Description */}
                {repo.description && (
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                    {repo.description}
                  </p>
                )}

                {/* Stats row */}
                <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Star size={11} className="text-yellow-500" />
                    {formatStars(repo.stars)}
                  </span>
                  <span className="flex items-center gap-1">
                    <ForkIcon size={11} />
                    {formatStars(repo.forks)}
                  </span>
                  {repo.language && <span>{repo.language}</span>}
                  {repo.license && (
                    <span className="obs-tag text-[0.625rem] py-0">{repo.license}</span>
                  )}
                  {repo.detectedType && (
                    <span className="obs-tag text-[0.625rem] py-0 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                      {repo.detectedType.replace('_', ' ')}
                    </span>
                  )}
                </div>
              </div>

              <ExternalLink
                size={12}
                className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-1"
              />
            </a>
          ))}
        </div>
      )}
    </ModuleWrapper>
  );
}
