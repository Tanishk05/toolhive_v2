'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Activity, Bot, Server, Users } from 'lucide-react';

interface PlatformStatsProps {
  stats: {
    totalTools: number;
    totalAgents: number;
    totalMCPs: number;
    totalUsers: number;
  };
}

export function PlatformStats({ stats }: PlatformStatsProps) {
  if (!stats) return null;

  const STATS = [
    {
      label: 'Active AI Tools',
      value: stats.totalTools,
      icon: Activity,
      colorClass: 'text-ai-tools',
      bgClass: 'bg-ai-tools/10',
    },
    {
      label: 'Autonomous Agents',
      value: stats.totalAgents,
      icon: Bot,
      colorClass: 'text-agents',
      bgClass: 'bg-agents/10',
    },
    {
      label: 'MCP Servers',
      value: stats.totalMCPs,
      icon: Server,
      colorClass: 'text-mcp',
      bgClass: 'bg-mcp/10',
    },
    {
      label: 'Community Developers',
      value: stats.totalUsers,
      icon: Users,
      colorClass: 'text-community',
      bgClass: 'bg-community/10',
    },
  ];

  return (
    <section className="py-[120px] md:py-[180px] relative z-10">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
          The scale of intelligence.
        </h2>
        <p className="text-xl text-muted-foreground">
          ToolHive is the largest, fastest-growing AI ecosystem platform, connecting every layer of
          the modern AI stack.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ delay: i * 0.1, duration: 0.5, type: 'spring' }}
            className="p-8 rounded-[2rem] bg-card/40 backdrop-blur-md border border-border/50 flex flex-col relative overflow-hidden group hover:bg-card/60 transition-colors"
          >
            <div
              className={`absolute top-0 right-0 w-32 h-32 ${stat.bgClass} blur-[50px] -translate-y-1/2 translate-x-1/2 rounded-full opacity-50 group-hover:opacity-100 transition-opacity duration-500`}
            />

            <div className="flex justify-between items-start mb-12 relative z-10">
              <div
                className={`w-12 h-12 rounded-2xl ${stat.bgClass} ${stat.colorClass} flex items-center justify-center border border-current/20`}
              >
                <stat.icon className="w-6 h-6" />
              </div>
            </div>

            <div className="relative z-10 mt-auto">
              <div className="text-4xl md:text-5xl font-black tracking-tighter mb-2 text-foreground">
                {new Intl.NumberFormat('en-US').format(stat.value)}
              </div>
              <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
