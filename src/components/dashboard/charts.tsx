'use client';

import * as React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { cn } from '@/utils';

export interface ChartWrapperProps {
  data: any[];
  height?: number | string;
  className?: string;
  xDataKey?: string;
  series: { dataKey: string; color?: string; fill?: string }[];
}

export function AreaChartWrapper({
  data,
  height = 300,
  className,
  xDataKey = 'name',
  series,
}: ChartWrapperProps) {
  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            {series.map((s, i) => (
              <linearGradient key={i} id={`color${s.dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={s.color || 'var(--primary)'} stopOpacity={0.3} />
                <stop offset="95%" stopColor={s.color || 'var(--primary)'} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey={xDataKey}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            dx={-10}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--popover)',
              borderColor: 'var(--border)',
              borderRadius: '8px',
            }}
            itemStyle={{ color: 'var(--popover-foreground)' }}
          />
          {series.map((s, i) => (
            <Area
              key={i}
              type="monotone"
              dataKey={s.dataKey}
              stroke={s.color || 'var(--primary)'}
              fillOpacity={1}
              fill={`url(#color${s.dataKey})`}
              strokeWidth={2}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
