'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Share2,
  ArrowRight,
  ShieldCheck,
  Download,
  Eye,
  Clock,
  Star,
} from 'lucide-react';
import { cn } from '@/utils';
import { formatDistanceToNow } from 'date-fns';

export interface EntityCardProps {
  id: string;
  name: string;
  slug: string;
  basePath: string; // e.g. '/agents' or '/tools'
  description: string;
  logo?: string;
  creator?: string;
  isVerified?: boolean;
  isEnterprise?: boolean;
  isOpenSource?: boolean;

  framework?: string;
  pricing?: string;
  capabilities?: string[];
  supportedModels?: string[];

  metrics: {
    downloads?: number;
    views?: number;
    rating?: number;
    updatedAt: Date;
  };

  accentColor: string; // Tailwind class
}

export function EntityCard({
  name,
  slug,
  basePath,
  description,
  logo,
  creator,
  isVerified,
  isEnterprise,
  isOpenSource,
  framework,
  pricing,
  capabilities = [],
  supportedModels = [],
  metrics,
  accentColor,
}: EntityCardProps) {
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US', { notation: 'compact' }).format(num);
  };

  return (
    <Link href={`${basePath}/${slug}`} className="block h-full group">
      <div className="h-full flex flex-col p-6 rounded-3xl bg-card border border-border/50 hover:border-current transition-all duration-300 hover:shadow-floating hover:-translate-y-1 relative overflow-hidden">
        {/* Hover Highlight Gradient */}
        <div
          className={`absolute top-0 left-0 w-full h-1 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-transparent via-current to-transparent ${accentColor}`}
        />

        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            {logo ? (
              <img
                src={logo}
                alt={name}
                className="w-14 h-14 rounded-2xl object-cover bg-background border border-border/50"
              />
            ) : (
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-2xl border border-current/20 bg-current/10 ${accentColor}`}
              >
                {name.charAt(0)}
              </div>
            )}

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-xl leading-none text-foreground group-hover:text-current transition-colors">
                  {name}
                </h3>
                {isVerified && <ShieldCheck size={16} className="text-blue-500 shrink-0" />}
              </div>

              {creator && (
                <div className="text-sm font-medium text-muted-foreground mt-1 flex items-center gap-2">
                  by {creator}
                  {isOpenSource && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-green-500/10 text-green-500 border border-green-500/20">
                      Open Source
                    </span>
                  )}
                  {isEnterprise && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                      Enterprise
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          <button className="w-8 h-8 rounded-full bg-background border border-border/50 flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shrink-0 opacity-0 group-hover:opacity-100">
            <Bookmark size={14} />
          </button>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed mb-6 flex-grow">
          {description}
        </p>

        {/* Tech Stack / Capabilities */}
        <div className="flex flex-col gap-2 mb-6">
          <div className="flex flex-wrap gap-1.5">
            {framework && (
              <span className="text-xs font-semibold px-2 py-1 rounded-md bg-muted text-foreground border border-border/50 flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${accentColor.replace('text', 'bg')}`} />
                {framework}
              </span>
            )}
            {pricing && (
              <span className="text-xs font-semibold px-2 py-1 rounded-md bg-muted text-foreground border border-border/50">
                {pricing}
              </span>
            )}
            {capabilities.slice(0, 2).map((cap, i) => (
              <span
                key={i}
                className="text-xs font-medium px-2 py-1 rounded-md bg-background border border-border/50 text-muted-foreground"
              >
                {cap}
              </span>
            ))}
            {capabilities.length > 2 && (
              <span className="text-xs font-medium px-2 py-1 rounded-md bg-background border border-border/50 text-muted-foreground">
                +{capabilities.length - 2}
              </span>
            )}
          </div>
        </div>

        {/* Metrics Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-border/40 mt-auto">
          <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
            {metrics.downloads !== undefined && (
              <span className="flex items-center gap-1.5" title="Downloads">
                <Download size={14} /> {formatNumber(metrics.downloads)}
              </span>
            )}
            {metrics.views !== undefined && (
              <span className="flex items-center gap-1.5" title="Views">
                <Eye size={14} /> {formatNumber(metrics.views)}
              </span>
            )}
            {metrics.rating !== undefined && metrics.rating > 0 && (
              <span className="flex items-center gap-1.5 text-yellow-500" title="Rating">
                <Star size={14} className="fill-current" /> {metrics.rating.toFixed(1)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            <Clock size={12} />
            {formatDistanceToNow(new Date(metrics.updatedAt), { addSuffix: true })}
          </div>
        </div>
      </div>
    </Link>
  );
}
