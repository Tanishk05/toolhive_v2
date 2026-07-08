'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowUpRight } from 'lucide-react';

interface Framework {
  name: string;
  slug: string;
  logo?: string;
  description: string;
  entityCount: number;
  trending?: boolean;
}

interface FrameworkExplorerProps {
  title: string;
  frameworks: Framework[];
  basePath: string; // e.g. "/agents/explore?framework="
  accentColor: string;
}

export function FrameworkExplorer({
  title,
  frameworks,
  basePath,
  accentColor,
}: FrameworkExplorerProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
        <Link
          href={basePath}
          className={`text-sm font-semibold hover:underline flex items-center gap-1 ${accentColor}`}
        >
          Explore All <ChevronRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {frameworks.map((fw, idx) => (
          <Link key={fw.slug} href={`${basePath}${fw.slug}`} className="block group">
            <div className="p-6 rounded-3xl bg-card border border-border/50 hover:border-current hover:bg-muted/30 transition-all duration-300 relative overflow-hidden group-hover:-translate-y-1 group-hover:shadow-soft">
              <div
                className={`absolute top-0 right-0 w-24 h-24 bg-current opacity-0 group-hover:opacity-5 blur-2xl rounded-full transition-opacity ${accentColor}`}
              />

              <div className="flex flex-col h-full relative z-10">
                <div className="flex items-start justify-between mb-4">
                  {fw.logo ? (
                    <img
                      src={fw.logo}
                      alt={fw.name}
                      className="w-12 h-12 rounded-xl bg-background border border-border/50 object-cover"
                    />
                  ) : (
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl border border-current/20 bg-current/10 ${accentColor}`}
                    >
                      {fw.name.charAt(0)}
                    </div>
                  )}

                  {fw.trending && (
                    <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-orange-500 bg-orange-500/10 px-2 py-1 rounded-md border border-orange-500/20">
                      Trending
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-lg mb-1 group-hover:text-current transition-colors flex items-center gap-2">
                  {fw.name}
                  <ArrowUpRight
                    size={14}
                    className="opacity-0 -translate-y-1 translate-x-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all"
                  />
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{fw.description}</p>

                <div className="mt-auto text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-current opacity-50" />
                  {new Intl.NumberFormat('en-US').format(fw.entityCount)} available
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
