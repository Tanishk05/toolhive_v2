'use client';

import React from 'react';
import { Search, Sparkles } from 'lucide-react';

/**
 * Observatory Hero — headline, value proposition, and global search bar.
 * Search triggers the existing CommandPalette.
 */
export function ObservatoryHero() {
  const handleSearchClick = () => {
    // Trigger the existing command palette via keyboard event
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      metaKey: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
  };

  return (
    <div className="text-center max-w-4xl mx-auto mb-10 obs-animate-in">
      {/* Live Indicator */}
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tracking-wide uppercase">
          Live Intelligence
        </span>
      </div>

      {/* Headline */}
      <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-4 leading-[1.1]">
        <span className="bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text">
          AI{' '}
        </span>
        <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
          Observatory
        </span>
      </h1>

      {/* Subtitle */}
      <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-8 leading-relaxed">
        Real-time intelligence across AI companies, models, research, security, GitHub, the MCP
        ecosystem, and enterprise software.
      </p>

      {/* Search Bar */}
      <div className="flex justify-center">
        <button
          onClick={handleSearchClick}
          className="obs-search group"
          aria-label="Open search"
          id="observatory-search"
        >
          <Search
            size={18}
            className="text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0"
          />
          <span className="text-sm text-muted-foreground flex-1 text-left">
            Search companies, models, repos, papers, advisories…
          </span>
          <kbd className="obs-search-kbd hidden sm:inline-flex">/</kbd>
        </button>
      </div>
    </div>
  );
}
