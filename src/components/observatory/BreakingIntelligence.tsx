'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Zap, TrendingUp, TrendingDown, Circle, Clock, ExternalLink, Bookmark } from 'lucide-react';
import { ModuleWrapper, ModuleSkeleton } from './ModuleWrapper';
import type { IntelligenceArticle } from '@/services/observatory/observatory.types';

const SENTIMENT_CONFIG = {
  POSITIVE: { icon: <TrendingUp size={12} />, class: 'obs-sentiment-positive', label: 'Positive' },
  NEGATIVE: {
    icon: <TrendingDown size={12} />,
    class: 'obs-sentiment-negative',
    label: 'Negative',
  },
  NEUTRAL: { icon: <Circle size={12} />, class: 'obs-sentiment-neutral', label: 'Neutral' },
};

export function BreakingIntelligence() {
  const [articles, setArticles] = useState<IntelligenceArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchNews = useCallback(async () => {
    try {
      const res = await fetch('/api/observatory/news?limit=8');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setArticles(json.data || []);
      setLastUpdated(new Date().toISOString());
      setError(null);
    } catch {
      setError('Unable to load intelligence feed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews();
    const interval = setInterval(fetchNews, 3 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchNews]);

  const featured = articles[0];
  const rest = articles.slice(1);

  return (
    <ModuleWrapper
      title="Breaking Intelligence"
      icon={<Zap size={18} className="text-amber-500" />}
      viewAllHref="/observatory/news"
      isLoading={loading}
      error={error}
      lastUpdated={lastUpdated}
      onRetry={fetchNews}
    >
      {loading ? (
        <ModuleSkeleton rows={4} type="card" />
      ) : articles.length === 0 ? (
        <div className="obs-error">
          <p>No intelligence available. Data sources are being indexed.</p>
        </div>
      ) : (
        <div className="space-y-3 obs-stagger">
          {/* Featured Article */}
          {featured && (
            <a
              href={featured.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block obs-card-featured group"
            >
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${SENTIMENT_CONFIG[featured.sentiment]?.class || ''}`}
                >
                  {SENTIMENT_CONFIG[featured.sentiment]?.icon}
                  {featured.source}
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock size={11} />
                  {formatRelativeTime(featured.publishedAt)}
                </span>
                {featured.readingTimeMinutes && (
                  <span className="text-xs text-muted-foreground">
                    {featured.readingTimeMinutes} min read
                  </span>
                )}
                <div className="ml-auto obs-importance">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className={`obs-importance-dot ${i < Math.ceil(featured.importance / 2) ? 'active' : ''}`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="text-lg font-bold leading-snug group-hover:text-indigo-500 transition-colors mb-2">
                {featured.title}
              </h3>

              {featured.summary && (
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                  {featured.summary}
                </p>
              )}

              {/* AI Digest */}
              {featured.aiDigest?.keyTakeaways && featured.aiDigest.keyTakeaways.length > 0 && (
                <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-lg p-3 mb-3">
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1.5 uppercase tracking-wider">
                    Key Takeaways
                  </p>
                  <ul className="space-y-1">
                    {featured.aiDigest.keyTakeaways.slice(0, 3).map((t, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex gap-1.5">
                        <span className="text-indigo-500 mt-0.5">•</span>
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex items-center gap-2 flex-wrap">
                {Array.from(new Set(featured.categories))
                  .slice(0, 3)
                  .map((c, idx) => (
                    <span key={`${c}-${idx}`} className="obs-tag">
                      {c}
                    </span>
                  ))}
                {featured.relatedEntities.slice(0, 2).map((e) => (
                  <span
                    key={e.id}
                    className="obs-tag bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                  >
                    {e.name}
                  </span>
                ))}
                <ExternalLink
                  size={14}
                  className="ml-auto text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                />
              </div>
            </a>
          )}

          {/* Rest of Articles */}
          {rest.map((article) => (
            <a
              key={article.id}
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block obs-card group"
            >
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${SENTIMENT_CONFIG[article.sentiment]?.class || ''}`}
                >
                  {SENTIMENT_CONFIG[article.sentiment]?.icon}
                  {article.source}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTime(article.publishedAt)}
                </span>
                <div className="ml-auto obs-importance">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className={`obs-importance-dot ${i < Math.ceil(article.importance / 2) ? 'active' : ''}`}
                    />
                  ))}
                </div>
              </div>
              <h3 className="text-sm font-bold group-hover:text-indigo-500 transition-colors">
                {article.title}
              </h3>
              {article.summary && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{article.summary}</p>
              )}
              <div className="flex gap-1.5 mt-2 flex-wrap">
                {Array.from(new Set(article.categories))
                  .slice(0, 3)
                  .map((c, idx) => (
                    <span key={`${c}-${idx}`} className="obs-tag">
                      {c}
                    </span>
                  ))}
              </div>
            </a>
          ))}
        </div>
      )}
    </ModuleWrapper>
  );
}

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
