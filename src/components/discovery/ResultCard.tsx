'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Bookmark, Scale, ExternalLink, ShieldCheck } from 'lucide-react';
import Image from 'next/image';

interface ResultCardProps {
  tool: {
    slug: string;
    title: string;
    description?: string;
    image?: string;
    type: string;
    pricing?: string;
    tags?: string[];
    verified?: boolean;
    popularity?: number;
  };
  onQuickPreview: (slug: string) => void;
  onCompare: (slug: string) => void;
}

export function ResultCard({ tool, onQuickPreview, onCompare }: ResultCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="group relative flex flex-col bg-card border border-border/50 rounded-2xl p-5 shadow-sm hover:shadow-xl hover:border-primary/50 transition-all duration-300"
    >
      {/* Top Header Row */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center overflow-hidden border border-border/50">
            {tool.image ? (
              <Image
                src={tool.image}
                alt={tool.title}
                width={48}
                height={48}
                className="object-cover"
              />
            ) : (
              <span className="text-xl font-bold text-muted-foreground">
                {tool.title.charAt(0)}
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                <Link href={`/tools/${tool.slug}`}>{tool.title}</Link>
              </h3>
              {tool.verified && (
                <span title="Verified by ToolHive">
                  <ShieldCheck className="w-4 h-4 text-green-500" />
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
              {tool.type.replace('_', ' ')}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onCompare(tool.slug)}
            className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            title="Compare"
          >
            <Scale className="w-4 h-4" />
          </button>
          <button
            className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            title="Save"
          >
            <Bookmark className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary */}
      <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
        {tool.description ||
          'No description available for this tool. Explore to learn more about its capabilities.'}
      </p>

      {/* Tags & Badges */}
      <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/50">
        <div className="flex flex-wrap gap-2 overflow-hidden h-6">
          {tool.pricing && (
            <span className="px-2 py-0.5 rounded-full bg-green-500/10 text-green-500 text-xs font-semibold whitespace-nowrap">
              {tool.pricing}
            </span>
          )}
          {tool.tags?.slice(0, 2).map((tag, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs font-medium whitespace-nowrap truncate max-w-[80px]"
            >
              {tag}
            </span>
          ))}
        </div>

        <button
          onClick={() => onQuickPreview(tool.slug)}
          className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 transition-colors whitespace-nowrap ml-2"
        >
          Quick View <ExternalLink className="w-3 h-3" />
        </button>
      </div>
    </motion.div>
  );
}
