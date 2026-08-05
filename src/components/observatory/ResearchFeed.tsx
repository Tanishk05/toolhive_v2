'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { BookOpen, ExternalLink, Code2, Quote } from 'lucide-react';
import { ModuleWrapper, ModuleSkeleton } from './ModuleWrapper';
import type { ResearchItem } from '@/services/observatory/observatory.types';

export function ResearchFeed() {
  const [papers, setPapers] = useState<ResearchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchPapers = useCallback(async () => {
    try {
      const res = await fetch('/api/observatory/research?limit=6');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setPapers(json.data || []);
      setLastUpdated(new Date().toISOString());
      setError(null);
    } catch {
      setError('Unable to load research feed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPapers();
    const interval = setInterval(fetchPapers, 60 * 60 * 1000); // 1 hour
    return () => clearInterval(interval);
  }, [fetchPapers]);

  return (
    <ModuleWrapper
      title="Research Intelligence"
      icon={<BookOpen size={18} className="text-rose-500" />}
      viewAllHref="/research"
      isLoading={loading}
      error={error}
      lastUpdated={lastUpdated}
      onRetry={fetchPapers}
    >
      {loading ? (
        <ModuleSkeleton rows={4} type="card" />
      ) : papers.length === 0 ? (
        <div className="obs-error">
          <p>No research papers found. Indexing from arXiv is in progress.</p>
        </div>
      ) : (
        <div className="space-y-2 obs-stagger">
          {papers.map((paper) => (
            <a
              key={paper.id}
              href={paper.paperUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block obs-card group"
            >
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                {/* Source badge */}
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/10">
                  <BookOpen size={11} />
                  {paper.source === 'arxiv' ? 'arXiv' : 'Paper'}
                </span>

                {/* ArXiv ID */}
                {paper.arxivId && (
                  <span className="text-xs font-mono text-muted-foreground">{paper.arxivId}</span>
                )}

                {/* Citation count */}
                {paper.citationCount != null && paper.citationCount > 0 && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground ml-auto">
                    <Quote size={11} />
                    {paper.citationCount} citations
                  </span>
                )}

                {/* Code badge */}
                {paper.hasCode && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500">
                    <Code2 size={11} />
                    Code
                  </span>
                )}
              </div>

              {/* Title */}
              <h3 className="text-sm font-bold leading-snug group-hover:text-rose-500 transition-colors line-clamp-2">
                {paper.title}
              </h3>

              {/* Authors */}
              <p className="text-xs text-muted-foreground mt-1 truncate">
                {paper.authors.slice(0, 4).join(', ')}
                {paper.authors.length > 4 && ` +${paper.authors.length - 4}`}
              </p>

              {/* Abstract */}
              <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                {paper.abstract}
              </p>

              {/* Categories */}
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                {Array.from(new Set(paper.categories))
                  .slice(0, 3)
                  .map((c, idx) => (
                    <span key={`${c}-${idx}`} className="obs-tag text-[0.625rem]">
                      {c}
                    </span>
                  ))}
                <span className="text-xs text-muted-foreground ml-auto">
                  {formatDate(paper.publishedAt)}
                </span>
                <ExternalLink
                  size={11}
                  className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                />
              </div>
            </a>
          ))}
        </div>
      )}
    </ModuleWrapper>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
