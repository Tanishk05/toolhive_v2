'use client';

import React from 'react';
import Link from 'next/link';
import { Bot, Server, Brain, ArrowRight, Star, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import { FreeToolsShowcase } from '@/components/landing/sections/FreeToolsShowcase';

interface EcosystemShowcaseProps {
  popularTools: any[];
  trendingAgents: any[];
  topModels: any[];
  popularMCPs: any[];
}

export function EcosystemShowcase({
  popularTools,
  trendingAgents,
  topModels,
  popularMCPs,
}: EcosystemShowcaseProps) {
  const SECTIONS = [
    {
      title: 'Popular AI Tools',
      description: 'The most active and highly rated AI products in the ecosystem.',
      link: '/tools',
      icon: Activity, // Use a new icon, need to import Activity
      layout: 'grid',
      colorClass: 'text-ai-tools bg-ai-tools/10 border-ai-tools/20',
      hoverBorder: 'hover:border-ai-tools/50',
      tagBg: 'bg-ai-tools/10 text-ai-tools',
      items:
        popularTools && popularTools.length > 0
          ? popularTools.map((t) => ({
              name: t.name,
              desc: t.shortDescription || t.tagline,
              slug: t.slug,
              isToolHiveOriginal: t.isToolHiveOriginal,
              routeOverride: t.routeOverride,
              tag: t.pricing || 'FREE',
              stars: t.popularityScore ? `${t.popularityScore}` : 'New',
              author: t.developerInfo?.name || t.createdBy?.name || 'Community',
            }))
          : null,
    },
    {
      title: 'Trending Agents',
      description: 'Autonomous AI systems executing complex tasks across tools.',
      link: '/agents',
      icon: Bot,
      layout: 'grid',
      colorClass: 'text-agents bg-agents/10 border-agents/20',
      hoverBorder: 'hover:border-agents/50',
      tagBg: 'bg-agents/10 text-agents',
      items:
        trendingAgents.length > 0
          ? trendingAgents.map((a) => ({
              name: a.name,
              desc: a.tagline || a.description,
              slug: a.slug,
              tag: 'AGENT',
              stars: a.rating ? `${a.rating} ★` : 'New',
              author: a.createdBy?.name || 'Community',
            }))
          : null,
    },
    {
      title: 'Top Models',
      description: 'The foundation models powering the ecosystem.',
      link: '/models',
      icon: Brain,
      layout: 'horizontal',
      colorClass: 'text-models bg-models/10 border-models/20',
      hoverBorder: 'hover:border-models/50',
      tagBg: 'bg-models/10 text-models',
      items:
        topModels.length > 0
          ? topModels.map((m) => ({
              name: m.name,
              desc: m.description,
              slug: m.slug,
              tag: m.type || 'LLM',
              stars: m.provider,
              author: m.provider,
            }))
          : null,
    },
    {
      title: 'Popular MCP Servers',
      description: 'Context and capabilities for your agents and IDEs.',
      link: '/mcp',
      icon: Server,
      layout: 'grid',
      colorClass: 'text-mcp bg-mcp/10 border-mcp/20',
      hoverBorder: 'hover:border-mcp/50',
      tagBg: 'bg-mcp/10 text-mcp',
      items:
        popularMCPs.length > 0
          ? popularMCPs.map((m) => ({
              name: m.name,
              desc: m.description,
              slug: m.slug,
              tag: 'MCP',
              stars: m.license || 'MIT',
              author: m.createdBy?.name || 'Community',
            }))
          : null,
    },
  ];

  return (
    <div className="space-y-[120px] md:space-y-[180px]">
      {SECTIONS.map((section, idx) => (
        <React.Fragment key={section.title}>
          <section className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${section.colorClass}`}
                  >
                    <section.icon className="w-6 h-6" />
                  </div>
                  <h2 className="text-3xl md:text-5xl font-bold tracking-tight">{section.title}</h2>
                </div>
                <p className="text-xl text-muted-foreground">{section.description}</p>
              </div>
              <Link href={section.link}>
                <button
                  className={`group flex items-center gap-2 px-6 py-3 rounded-full bg-card hover:bg-muted border border-border/50 ${section.hoverBorder} transition-all font-semibold text-sm`}
                >
                  View all{' '}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
            </div>

            {!section.items ? (
              <div className="w-full py-20 flex flex-col items-center justify-center border border-dashed border-border rounded-[2rem] bg-card/20 backdrop-blur-sm">
                <section.icon className="w-12 h-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-xl font-semibold mb-2">No data available</h3>
                <p className="text-muted-foreground text-sm">
                  Be the first to publish in this category.
                </p>
              </div>
            ) : section.layout === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {section.items.map((item: any, i: number) => (
                  <motion.div
                    key={item.slug}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ delay: i * 0.1, duration: 0.5, type: 'spring' }}
                  >
                    <Link
                      href={
                        item.routeOverride
                          ? item.routeOverride
                          : item.isToolHiveOriginal
                            ? `/studio/${item.slug}`
                            : `${section.link}/${item.slug}`
                      }
                    >
                      <div
                        className={`group relative p-8 rounded-[2rem] bg-card/40 backdrop-blur-sm border border-border/50 ${section.hoverBorder} transition-all hover:-translate-y-2 cursor-pointer h-full flex flex-col overflow-hidden`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                        <div className="flex items-start justify-between mb-6 relative z-10">
                          <span
                            className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${section.tagBg}`}
                          >
                            {item.tag}
                          </span>
                          <div className="flex items-center gap-1 text-sm font-medium text-muted-foreground bg-muted/50 px-3 py-1 rounded-full">
                            <Star className="w-4 h-4" />
                            {item.stars}
                          </div>
                        </div>

                        <div className="relative z-10">
                          <h3 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">
                            {item.name}
                          </h3>
                          <p className="text-base text-muted-foreground mb-6 line-clamp-2">
                            {item.desc}
                          </p>
                        </div>

                        <div className="mt-auto flex items-center gap-2 pt-6 border-t border-border/50 relative z-10">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-muted to-muted-foreground/30" />
                          <span className="text-sm font-medium text-muted-foreground">
                            {item.author}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex gap-6 overflow-x-auto pb-8 snap-x snap-mandatory scrollbar-none -mx-6 px-6 md:mx-0 md:px-0">
                {section.items.map((item: any, i: number) => (
                  <motion.div
                    key={item.slug}
                    className="min-w-[300px] md:min-w-[400px] snap-start"
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ delay: i * 0.1, duration: 0.5, type: 'spring' }}
                  >
                    <Link
                      href={
                        item.routeOverride
                          ? item.routeOverride
                          : item.isToolHiveOriginal
                            ? `/studio/${item.slug}`
                            : `${section.link}/${item.slug}`
                      }
                    >
                      <div
                        className={`group relative p-8 rounded-[2rem] bg-card/40 backdrop-blur-sm border border-border/50 ${section.hoverBorder} transition-all hover:-translate-y-2 cursor-pointer h-full flex flex-col`}
                      >
                        <div className="flex items-start justify-between mb-6">
                          <span
                            className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${section.tagBg}`}
                          >
                            {item.tag}
                          </span>
                          <span className="text-sm font-mono text-muted-foreground bg-muted/50 px-3 py-1 rounded-full">
                            {item.stars}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                          {item.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-6 line-clamp-2">
                          {item.desc}
                        </p>

                        <div className="mt-auto flex items-center gap-2">
                          <span className="text-xs font-medium text-muted-foreground">
                            By {item.author}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {idx === 0 && (
            <div key="free-tools-showcase">
              <FreeToolsShowcase />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
