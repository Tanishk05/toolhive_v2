'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';

interface MarketplaceHeroProps {
  title: React.ReactNode;
  description: string;
  accentColor: string; // e.g. "text-blue-500", "text-purple-500"
  accentBg: string; // e.g. "bg-blue-500", "bg-purple-500"
  searchPlaceholder?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  featuredCategories?: string[];
  showSearch?: boolean;
}

export function MarketplaceHero({
  title,
  description,
  accentColor,
  accentBg,
  searchPlaceholder = 'Search marketplace...',
  primaryCta,
  secondaryCta,
  featuredCategories = [],
  showSearch = true,
}: MarketplaceHeroProps) {
  return (
    <div
      className="relative w-full overflow-hidden bg-background border-b border-border/40"
      style={{
        paddingTop: 'calc(var(--navbar-height) + var(--hero-offset))',
        paddingBottom: '48px', // Hero to Filters rhythm
      }}
    >
      {/* Decorative Blob */}
      <div
        className={`absolute top-0 right-1/4 w-[600px] h-[600px] ${accentBg} opacity-10 blur-[120px] rounded-full pointer-events-none -translate-y-1/2`}
      />
      <div
        className={`absolute bottom-0 left-0 w-[400px] h-[400px] ${accentBg} opacity-[0.07] blur-[100px] rounded-full pointer-events-none translate-y-1/2 -translate-x-1/3`}
      />

      <div className="container mx-auto px-6 relative z-10">
        <div className="mx-auto text-center" style={{ maxWidth: 'var(--hero-max-width)' }}>
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-black tracking-tight mb-6"
          >
            {title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto"
          >
            {description}
          </motion.p>

          {showSearch && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="max-w-2xl mx-auto mb-6 relative"
            >
              <div className="relative group">
                <div
                  className={`absolute inset-0 rounded-2xl ${accentBg} opacity-20 blur-md group-hover:opacity-30 transition-opacity`}
                />
                <div className="relative flex items-center bg-card/80 backdrop-blur-xl border border-border/50 rounded-2xl p-2 shadow-2xl focus-within:border-primary/50 transition-colors">
                  <Search className="w-6 h-6 text-muted-foreground ml-3 shrink-0" />
                  <input
                    type="text"
                    placeholder={searchPlaceholder}
                    className="flex-1 bg-transparent border-none text-lg px-4 py-3 outline-none text-foreground placeholder:text-muted-foreground/60"
                  />
                  <div className="hidden sm:flex gap-2 mr-2">
                    {secondaryCta && (
                      <button className="px-5 py-2.5 rounded-xl font-bold bg-muted hover:bg-muted/80 text-foreground transition-colors text-sm">
                        {secondaryCta.label}
                      </button>
                    )}
                    {primaryCta && (
                      <button
                        className={`px-6 py-2.5 rounded-xl font-bold ${accentBg} text-white hover:brightness-110 transition-all text-sm shadow-lg`}
                      >
                        {primaryCta.label}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {featuredCategories.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap justify-center gap-2"
            >
              <span className="text-sm font-semibold text-muted-foreground mr-2 py-1">
                Trending:
              </span>
              {featuredCategories.map((cat, idx) => (
                <button
                  key={idx}
                  className={`text-sm font-semibold px-4 py-1 rounded-full border border-border/40 bg-card/30 hover:bg-card hover:border-${accentColor.split('-')[1]}-500/50 transition-colors ${accentColor}`}
                >
                  {cat}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
