'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Brain,
  GitFork,
  Server,
  Bot,
  ShieldAlert,
  FileText,
  Newspaper,
  Building2,
} from 'lucide-react';
import { ModuleSkeleton } from './ModuleWrapper';
import type { ObservatoryStats, ObservatoryStat } from '@/services/observatory/observatory.types';

const ICON_MAP: Record<string, React.ReactNode> = {
  Brain: <Brain size={18} />,
  GitFork: <GitFork size={18} />,
  Server: <Server size={18} />,
  Bot: <Bot size={18} />,
  ShieldAlert: <ShieldAlert size={18} />,
  FileText: <FileText size={18} />,
  Newspaper: <Newspaper size={18} />,
  Building2: <Building2 size={18} />,
};

/**
 * Animated number counter that counts up from 0 to target.
 */
function AnimatedCounter({ value, duration = 1200 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (value === 0) {
      setDisplay(0);
      return;
    }

    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out curve
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.floor(eased * value));

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, duration]);

  return <>{display.toLocaleString()}</>;
}

export function LiveStats() {
  const [data, setData] = useState<ObservatoryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/observatory/stats');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json.data);
      setError(null);
    } catch (err) {
      setError('Failed to load stats');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    // Auto-refresh every 5 minutes
    const interval = setInterval(fetchStats, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  if (loading) {
    return <ModuleSkeleton type="stat" />;
  }

  if (error || !data) {
    return <ModuleSkeleton type="stat" />;
  }

  return (
    <div className="obs-stats-grid obs-stagger">
      {data.stats.map((stat) => (
        <div key={stat.key} className="obs-stat-card group">
          <div className={`${stat.color} transition-transform group-hover:scale-110`}>
            {ICON_MAP[stat.icon] || <Brain size={18} />}
          </div>
          <div className="obs-stat-value obs-count-up">
            <AnimatedCounter value={stat.value} />
          </div>
          <div className="obs-stat-label">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
