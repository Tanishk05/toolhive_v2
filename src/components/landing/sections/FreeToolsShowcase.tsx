'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Monitor, Lock, Zap, ArrowUpRight, Sparkles } from 'lucide-react';
import {
  FREE_TOOLS,
  getFeaturedFreeTools,
  FREE_TOOL_CATEGORIES,
  type FreeToolCategory,
} from '@/config/free-tools';
import { Icon } from '@/components/ui/icon';
import { ToolSearch } from '@/components/free-tools/ToolSearch';
import * as LucideIcons from 'lucide-react';

const CATEGORY_ICONS: Record<string, any> = {
  Code2: LucideIcons.Code2,
  Type: LucideIcons.Type,
  Palette: LucideIcons.Palette,
  Shield: LucideIcons.Shield,
  Sparkles: LucideIcons.Sparkles,
};

const ACCENT_ICON: Record<string, string> = {
  blue: 'text-blue-400',
  emerald: 'text-emerald-400',
  violet: 'text-violet-400',
  rose: 'text-rose-400',
  amber: 'text-amber-400',
};

const fadeUp: any = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.06, ease: [0.25, 0.1, 0.25, 1] },
  }),
};

export function FreeToolsShowcase() {
  const prefersReduced = useReducedMotion();
  const featuredTools = getFeaturedFreeTools();
  const [searchQuery, setSearchQuery] = React.useState('');
  const categories = Object.entries(FREE_TOOL_CATEGORIES) as [
    FreeToolCategory,
    { label: string; icon: string; color: string },
  ][];

  const PLATFORM_STATS = [
    { value: `${FREE_TOOLS.length}+`, label: 'Utilities', icon: Sparkles },
    { value: '100%', label: 'Client-side', icon: Monitor },
    { value: 'Zero', label: 'Login required', icon: Lock },
    { value: 'Instant', label: 'Load time', icon: Zap },
  ];

  return (
    <section className="relative py-32 md:py-40 overflow-hidden">
      {/* Background: subtle radial gradient */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(ellipse, var(--foreground), transparent 70%)' }}
        />
      </div>

      <div className="container px-6 mx-auto relative z-10">
        {/* ── Eyebrow ── */}
        <motion.div
          initial={prefersReduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          custom={0}
          variants={fadeUp}
          className="flex justify-center mb-6"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border/60 bg-muted/50 text-xs font-medium text-muted-foreground tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Privacy-first &middot; Open utilities
          </span>
        </motion.div>

        {/* ── Heading ── */}
        <motion.div
          initial={prefersReduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          custom={1}
          variants={fadeUp}
          className="text-center max-w-2xl mx-auto mb-6"
        >
          <h2 className="text-3xl md:text-[2.75rem] font-bold tracking-[-0.03em] leading-[1.15]">
            Developer utilities,
            <br />
            <span className="text-muted-foreground">built for speed.</span>
          </h2>
        </motion.div>

        {/* ── Subheading ── */}
        <motion.p
          initial={prefersReduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          custom={2}
          variants={fadeUp}
          className="text-center text-base text-muted-foreground max-w-lg mx-auto mb-10 leading-relaxed"
        >
          Fast, private, and beautifully crafted tools that run entirely in your browser. No
          accounts. No tracking. No servers.
        </motion.p>

        {/* ── Search ── */}
        <motion.div
          initial={prefersReduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          custom={3}
          variants={fadeUp}
          className="max-w-md mx-auto mb-10"
        >
          <ToolSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search utilities..."
            size="large"
          />
        </motion.div>

        {/* ── Categories ── */}
        <motion.div
          initial={prefersReduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          custom={4}
          variants={fadeUp}
          className="flex flex-wrap items-center justify-center gap-2 mb-16"
        >
          {categories.map(([key, cat]) => {
            const CatIcon = CATEGORY_ICONS[cat.icon] || Sparkles;
            return (
              <Link key={key} href={`/free-tools?category=${key}`}>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer">
                  <CatIcon className="h-3.5 w-3.5" />
                  {cat.label}
                </span>
              </Link>
            );
          })}
        </motion.div>

        {/* ── Featured Utilities Grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-12">
          {featuredTools.slice(0, 4).map((tool, index) => {
            const ToolIcon = (LucideIcons as any)[tool.icon] || Sparkles;
            const iconColor = ACCENT_ICON[tool.accentColor] || 'text-blue-400';

            return (
              <motion.div
                key={tool.slug}
                initial={prefersReduced ? false : 'hidden'}
                whileInView="visible"
                viewport={{ once: true, margin: '-40px' }}
                custom={index + 5}
                variants={fadeUp}
              >
                <Link
                  href={`/free-tools/${tool.slug}`}
                  className="block group outline-none focus-visible:ring-2 focus-visible:ring-foreground/20 rounded-xl"
                >
                  <div className="relative p-5 rounded-xl border border-border/60 bg-card ring-1 ring-transparent group-hover:border-border group-hover:shadow-[0_2px_20px_-6px_rgba(0,0,0,0.08)] transition-all duration-300">
                    {/* Icon */}
                    <div className="w-10 h-10 rounded-lg bg-muted/80 flex items-center justify-center mb-4 group-hover:bg-muted transition-colors duration-300">
                      <ToolIcon
                        className={`h-[18px] w-[18px] ${iconColor} transition-colors duration-300`}
                      />
                    </div>

                    {/* Badges */}
                    {(tool.isNew || tool.isFeatured) && (
                      <div className="absolute top-4 right-4 flex gap-1">
                        {tool.isNew && (
                          <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest rounded-md bg-emerald-500/10 text-emerald-400 leading-none">
                            New
                          </span>
                        )}
                      </div>
                    )}

                    {/* Content */}
                    <h3 className="text-[15px] font-semibold text-foreground mb-1.5 leading-snug">
                      {tool.name}
                    </h3>
                    <p className="text-[13px] text-muted-foreground leading-relaxed line-clamp-2 mb-4">
                      {tool.tagline}
                    </p>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-border/40">
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground/60">
                        <Monitor className="h-3 w-3" />
                        Client-side
                      </span>
                      <div className="w-6 h-6 rounded-md flex items-center justify-center text-muted-foreground/30 group-hover:text-foreground group-hover:bg-muted transition-all duration-200">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* ── Explore CTA ── */}
        <motion.div
          initial={prefersReduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          custom={9}
          variants={fadeUp}
          className="flex justify-center mb-20"
        >
          <Link href="/free-tools">
            <span className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer">
              Explore all utilities
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform duration-200" />
            </span>
          </Link>
        </motion.div>

        {/* ── Platform Stats ── */}
        <motion.div
          initial={prefersReduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          custom={10}
          variants={fadeUp}
        >
          <div className="border-t border-border/60 pt-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {PLATFORM_STATS.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-xl md:text-2xl font-semibold tracking-tight text-foreground mb-0.5">
                    {stat.value}
                  </div>
                  <div className="text-[13px] text-muted-foreground/60">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
