'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Server, ExternalLink, Wrench } from 'lucide-react';
import { ModuleWrapper, ModuleSkeleton } from './ModuleWrapper';
import type { MCPServerItem } from '@/services/observatory/observatory.types';

const STATUS_STYLES: Record<string, string> = {
  STABLE: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/10',
  BETA: 'bg-amber-500/10 text-amber-500 border-amber-500/10',
  ALPHA: 'bg-blue-500/10 text-blue-500 border-blue-500/10',
  LTS: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/10',
  DEPRECATED: 'bg-red-500/10 text-red-500 border-red-500/10',
};

export function MCPEcosystem() {
  const [servers, setServers] = useState<MCPServerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchServers = useCallback(async () => {
    try {
      const res = await fetch('/api/observatory/mcp?limit=6');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setServers(json.data || []);
      setLastUpdated(new Date().toISOString());
      setError(null);
    } catch {
      setError('Unable to load MCP servers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServers();
    const interval = setInterval(fetchServers, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchServers]);

  return (
    <ModuleWrapper
      title="MCP Ecosystem"
      icon={<Server size={18} className="text-amber-500" />}
      viewAllHref="/mcp"
      isLoading={loading}
      error={error}
      lastUpdated={lastUpdated}
      onRetry={fetchServers}
    >
      {loading ? (
        <ModuleSkeleton rows={4} type="compact" />
      ) : servers.length === 0 ? (
        <div className="obs-error">
          <p>No MCP servers indexed yet.</p>
        </div>
      ) : (
        <div className="space-y-1 obs-stagger">
          {servers.map((server) => (
            <div
              key={server.id}
              className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors group cursor-pointer"
            >
              {/* Icon */}
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                <Server size={14} className="text-amber-500" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate group-hover:text-amber-500 transition-colors">
                  {server.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-muted-foreground font-mono">v{server.version}</span>
                  <span className="text-xs text-muted-foreground">{server.language}</span>
                  {server.toolCount > 0 && (
                    <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                      <Wrench size={10} />
                      {server.toolCount}
                    </span>
                  )}
                </div>
              </div>

              {/* Status badge */}
              <span
                className={`text-[0.625rem] font-bold px-2 py-0.5 rounded-full border flex-shrink-0 ${STATUS_STYLES[server.status] || STATUS_STYLES.STABLE}`}
              >
                {server.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </ModuleWrapper>
  );
}
