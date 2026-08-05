'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { cn } from '@/utils';
import { ArrowUpRight, Monitor, Sparkles } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import type { FreeToolDefinition } from '@/config/free-tools';

interface FreeToolCardProps {
  tool: FreeToolDefinition;
  isFavorited?: boolean;
  index?: number;
  variant?: 'default' | 'featured';
}

const ACCENT_STYLES: Record<string, { icon: string; ring: string }> = {
  blue: { icon: 'text-blue-400', ring: 'group-hover:ring-blue-500/20' },
  emerald: { icon: 'text-emerald-400', ring: 'group-hover:ring-emerald-500/20' },
  violet: { icon: 'text-violet-400', ring: 'group-hover:ring-violet-500/20' },
  rose: { icon: 'text-rose-400', ring: 'group-hover:ring-rose-500/20' },
  amber: { icon: 'text-amber-400', ring: 'group-hover:ring-amber-500/20' },
};

export function FreeToolCard({
  tool,
  isFavorited = false,
  index = 0,
  variant = 'default',
}: FreeToolCardProps) {
  const accent = ACCENT_STYLES[tool.accentColor] || ACCENT_STYLES.blue;
  const IconComponent = (LucideIcons as any)[tool.icon] || Sparkles;
  const isFeatured = variant === 'featured';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, delay: index * 0.04, ease: [0.25, 0.1, 0.25, 1] }}
      layout
    >
      <Link
        href={`/free-tools/${tool.slug}`}
        className="block group outline-none focus-visible:ring-2 focus-visible:ring-foreground/20 rounded-xl"
      >
        <div
          className={cn(
            'relative rounded-xl border border-border/60 bg-card transition-all duration-300',
            'ring-1 ring-transparent',
            'group-hover:border-border group-hover:shadow-[0_2px_20px_-6px_rgba(0,0,0,0.1)]',
            accent.ring,
            isFeatured ? 'p-6' : 'p-5'
          )}
        >
          {/* Top row: icon + badges */}
          <div className="flex items-start justify-between mb-4">
            <div
              className={cn(
                'flex items-center justify-center rounded-lg bg-muted/80 transition-colors duration-300 group-hover:bg-muted',
                isFeatured ? 'w-11 h-11' : 'w-10 h-10'
              )}
            >
              <IconComponent
                className={cn(
                  'transition-colors duration-300',
                  accent.icon,
                  isFeatured ? 'h-5 w-5' : 'h-[18px] w-[18px]'
                )}
              />
            </div>

            <div className="flex items-center gap-1.5">
              {tool.isNew && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest rounded-md bg-emerald-500/10 text-emerald-400 leading-none">
                  New
                </span>
              )}
              {tool.isFeatured && variant !== 'featured' && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest rounded-md bg-amber-500/10 text-amber-400 leading-none">
                  Popular
                </span>
              )}
            </div>
          </div>

          {/* Title */}
          <h3
            className={cn(
              'font-semibold text-foreground leading-snug mb-1.5 transition-colors',
              isFeatured ? 'text-base' : 'text-[15px]'
            )}
          >
            {tool.name}
          </h3>

          {/* Description */}
          <p
            className={cn(
              'text-muted-foreground leading-relaxed mb-4',
              isFeatured ? 'text-sm line-clamp-3' : 'text-[13px] line-clamp-2'
            )}
          >
            {tool.tagline}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-border/40">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground/70">
                <Monitor className="h-3 w-3" />
                Client-side
              </span>
              <span className="text-[11px] text-muted-foreground/50">
                {tool.category.charAt(0).toUpperCase() + tool.category.slice(1)}
              </span>
            </div>

            <div className="flex items-center justify-center w-6 h-6 rounded-md text-muted-foreground/40 group-hover:text-foreground group-hover:bg-muted transition-all duration-200">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
