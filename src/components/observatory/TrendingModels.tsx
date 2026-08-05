'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Sparkles, Download, Heart, ExternalLink } from 'lucide-react';
import { ModuleWrapper, ModuleSkeleton } from './ModuleWrapper';
import type { TrendingModel } from '@/services/observatory/observatory.types';

// Provider brand colors
const PROVIDER_COLORS: Record<string, string> = {
  OpenAI: '#10a37f',
  Anthropic: '#d97757',
  Google: '#4285f4',
  Meta: '#1877f2',
  Microsoft: '#00a4ef',
  Mistral: '#ff7000',
  DeepSeek: '#4f6df5',
  NVIDIA: '#76b900',
  'Stability AI': '#b45eff',
  Alibaba: '#ff6a00',
  'Black Forest Labs': '#9333ea',
};

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export function TrendingModels() {
  const [models, setModels] = useState<TrendingModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchModels = useCallback(async () => {
    try {
      const res = await fetch('/api/observatory/models?limit=8');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setModels(json.data || []);
      setLastUpdated(new Date().toISOString());
      setError(null);
    } catch {
      setError('Unable to load trending models');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModels();
    const interval = setInterval(fetchModels, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchModels]);

  return (
    <ModuleWrapper
      title="Trending Models"
      icon={<Sparkles size={18} className="text-indigo-500" />}
      viewAllHref="/models"
      isLoading={loading}
      error={error}
      lastUpdated={lastUpdated}
      onRetry={fetchModels}
    >
      {loading ? (
        <ModuleSkeleton rows={6} type="compact" />
      ) : models.length === 0 ? (
        <div className="obs-error">
          <p>No trending models found.</p>
        </div>
      ) : (
        <div className="space-y-1 obs-stagger">
          {models.map((model, idx) => (
            <a
              key={model.id}
              href={model.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors group"
            >
              {/* Rank */}
              <span className="text-xs font-bold text-muted-foreground w-5 text-center tabular-nums">
                {idx + 1}
              </span>

              {/* Provider color dot */}
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: PROVIDER_COLORS[model.provider] || '#6366f1' }}
                title={model.provider}
              />

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate group-hover:text-indigo-500 transition-colors">
                  {model.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-muted-foreground">{model.provider}</span>
                  {model.pipelineTag && (
                    <span className="obs-tag text-[0.625rem] py-0">{model.pipelineTag}</span>
                  )}
                </div>
              </div>

              {/* Metrics */}
              <div className="flex items-center gap-3 text-xs text-muted-foreground flex-shrink-0">
                <span className="flex items-center gap-1" title="Downloads">
                  <Download size={11} />
                  {formatCount(model.downloads)}
                </span>
                <span className="flex items-center gap-1" title="Likes">
                  <Heart size={11} />
                  {formatCount(model.likes)}
                </span>
              </div>

              <ExternalLink
                size={12}
                className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
              />
            </a>
          ))}
        </div>
      )}
    </ModuleWrapper>
  );
}
