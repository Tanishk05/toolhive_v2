'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Building2, CheckCircle, ExternalLink, Globe } from 'lucide-react';
import { ModuleWrapper, ModuleSkeleton } from './ModuleWrapper';
import type { CompanyIntel } from '@/services/observatory/observatory.types';

// Company brand colors for the initial letter avatar
const COMPANY_COLORS: Record<string, string> = {
  openai: '#10a37f',
  anthropic: '#d97757',
  'google-deepmind': '#4285f4',
  'meta-ai': '#1877f2',
  microsoft: '#00a4ef',
  nvidia: '#76b900',
  'mistral-ai': '#ff7000',
  xai: '#000000',
  deepseek: '#4f6df5',
  cohere: '#39594d',
  perplexity: '#20808d',
  cursor: '#000000',
};

export function CompanyTracker() {
  const [companies, setCompanies] = useState<CompanyIntel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchCompanies = useCallback(async () => {
    try {
      const res = await fetch('/api/observatory/companies');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setCompanies(json.data || []);
      setLastUpdated(new Date().toISOString());
      setError(null);
    } catch {
      setError('Unable to load company data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCompanies();
    const interval = setInterval(fetchCompanies, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchCompanies]);

  return (
    <ModuleWrapper
      title="AI Companies"
      icon={<Building2 size={18} className="text-cyan-500" />}
      isLoading={loading}
      error={error}
      lastUpdated={lastUpdated}
      onRetry={fetchCompanies}
    >
      {loading ? (
        <ModuleSkeleton rows={6} type="compact" />
      ) : companies.length === 0 ? (
        <div className="obs-error">
          <p>No companies tracked yet.</p>
        </div>
      ) : (
        <div className="obs-company-grid obs-stagger">
          {companies.slice(0, 12).map((company) => (
            <a
              key={company.id}
              href={company.website || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-1.5 p-3 rounded-lg hover:bg-muted/50 transition-colors group text-center"
            >
              {/* Avatar */}
              {company.logo ? (
                <img
                  src={company.logo}
                  alt={company.name}
                  className="w-10 h-10 rounded-xl object-cover"
                  loading="lazy"
                />
              ) : (
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                  style={{
                    backgroundColor: COMPANY_COLORS[company.slug] || '#6366f1',
                  }}
                >
                  {company.name.charAt(0)}
                </div>
              )}

              {/* Name */}
              <p className="text-xs font-semibold truncate w-full group-hover:text-cyan-500 transition-colors">
                {company.name}
              </p>

              {/* Verified badge */}
              {company.isVerified && <CheckCircle size={12} className="text-blue-500" />}
            </a>
          ))}
        </div>
      )}
    </ModuleWrapper>
  );
}
