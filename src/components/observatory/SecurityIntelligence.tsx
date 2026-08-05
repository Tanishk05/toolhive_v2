'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { ShieldAlert, ExternalLink, AlertTriangle } from 'lucide-react';
import { ModuleWrapper, ModuleSkeleton } from './ModuleWrapper';
import type { SecurityAlert } from '@/services/observatory/observatory.types';

const SEVERITY_STYLES: Record<string, string> = {
  CRITICAL: 'obs-severity-critical',
  HIGH: 'obs-severity-high',
  MEDIUM: 'obs-severity-medium',
  LOW: 'obs-severity-low',
};

export function SecurityIntelligence() {
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await fetch('/api/observatory/security?limit=6');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setAlerts(json.data || []);
      setLastUpdated(new Date().toISOString());
      setError(null);
    } catch {
      setError('Unable to load security advisories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  return (
    <ModuleWrapper
      title="Security Advisories"
      icon={<ShieldAlert size={18} className="text-red-500" />}
      viewAllHref="/security"
      isLoading={loading}
      error={error}
      lastUpdated={lastUpdated}
      onRetry={fetchAlerts}
    >
      {loading ? (
        <ModuleSkeleton rows={4} type="list" />
      ) : alerts.length === 0 ? (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-sm text-emerald-600 dark:text-emerald-400">
          <ShieldAlert size={16} />
          No active security advisories. All clear.
        </div>
      ) : (
        <div className="space-y-2 obs-stagger">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="obs-card group cursor-pointer"
              onClick={() => alert.references?.[0] && window.open(alert.references[0], '_blank')}
            >
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                {/* Severity badge */}
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${SEVERITY_STYLES[alert.severity] || SEVERITY_STYLES.MEDIUM}`}
                >
                  {alert.severity}
                </span>

                {/* CVE ID */}
                {alert.cveId && (
                  <span className="text-xs font-mono text-muted-foreground">{alert.cveId}</span>
                )}
                {alert.ghsaId && !alert.cveId && (
                  <span className="text-xs font-mono text-muted-foreground">{alert.ghsaId}</span>
                )}

                {/* CVSS Score */}
                {alert.cvssScore && (
                  <span className="text-xs font-mono text-muted-foreground ml-auto">
                    CVSS {Number(alert.cvssScore).toFixed(1)}
                  </span>
                )}

                {/* Patch status */}
                {alert.patchAvailable && (
                  <span className="text-xs font-semibold text-emerald-500">Patch available</span>
                )}
              </div>

              <p className="text-sm font-semibold leading-snug group-hover:text-red-500 transition-colors line-clamp-2">
                {alert.title}
              </p>

              {/* Affected packages */}
              {alert.affectedPackages.length > 0 && (
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  {alert.affectedPackages.slice(0, 3).map((pkg, i) => (
                    <span key={i} className="obs-tag text-[0.625rem]">
                      {pkg.ecosystem}/{pkg.name}
                    </span>
                  ))}
                  {alert.affectedPackages.length > 3 && (
                    <span className="obs-tag text-[0.625rem]">
                      +{alert.affectedPackages.length - 3} more
                    </span>
                  )}
                </div>
              )}

              {/* Source indicator */}
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <span className="capitalize">{alert.source}</span>
                <span>•</span>
                <span>{formatDate(alert.publishedAt)}</span>
                <ExternalLink
                  size={11}
                  className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </ModuleWrapper>
  );
}

function formatDate(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
