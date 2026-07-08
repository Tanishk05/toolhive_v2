'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, ChevronDown, LayoutGrid, List as ListIcon } from 'lucide-react';
import { Icon, IconName } from '@/components/ui/icon';
import { cn } from '@/utils';

interface FilterOption {
  label: string;
  value: string;
}

interface FilterGroup {
  id: string;
  label: string;
  icon: any;
  options: FilterOption[];
}

interface StickyDiscoveryBarProps {
  filters: FilterGroup[];
  accentColor: string; // Tailwind class e.g. "text-blue-500"
}

export function StickyDiscoveryBar({ filters, accentColor }: StickyDiscoveryBarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    const handleScroll = () => {
      // The hero is 450px, so we become sticky and blurred shortly after
      setIsScrolled(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      className={cn(
        'w-full transition-all duration-300 border-b border-border/40 px-4',
        isScrolled ? 'bg-background/80 backdrop-blur-xl py-3 shadow-lg' : 'bg-background py-4'
      )}
    >
      <div className="container mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
          {/* Filter Chips Container */}
          <div className="flex items-center gap-2 flex-1 min-w-max">
            <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border/50 text-sm font-bold text-foreground hover:bg-muted transition-colors mr-2">
              <Filter size={16} />
              Filters
            </button>

            <div className="w-px h-6 bg-border/50 mr-2" />

            {filters.map((group) => {
              const isActive = activeDropdown === group.id;

              return (
                <div key={group.id} className="relative">
                  <button
                    onClick={() => setActiveDropdown(isActive ? null : group.id)}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-all',
                      isActive
                        ? `border-current bg-muted/50 ${accentColor}`
                        : 'border-border/50 bg-card hover:bg-muted hover:border-border/80 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <Icon name={group.icon} size={14} className={isActive ? '' : 'opacity-70'} />
                    {group.label}
                    <ChevronDown
                      size={14}
                      className={cn('transition-transform', isActive && 'rotate-180')}
                    />
                  </button>

                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 mt-2 w-56 bg-card border border-border/50 shadow-xl rounded-2xl p-2 z-[60]"
                      >
                        {group.options.map((opt) => (
                          <label
                            key={opt.value}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/80 cursor-pointer group/item transition-colors"
                          >
                            <div className="relative flex items-center justify-center w-4 h-4 rounded border border-border/80 group-hover/item:border-primary/50">
                              <input type="checkbox" className="peer sr-only" />
                              <div className="absolute inset-0 bg-primary opacity-0 peer-checked:opacity-100 rounded-[3px] transition-opacity flex items-center justify-center">
                                <svg
                                  className="w-2.5 h-2.5 text-primary-foreground"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                              </div>
                            </div>
                            <span className="text-sm font-medium">{opt.label}</span>
                          </label>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-4 shrink-0 border-l border-border/50 pl-4">
            <div className="flex items-center bg-card rounded-full p-1 border border-border/50">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-1.5 rounded-full transition-colors',
                  viewMode === 'grid'
                    ? 'bg-muted text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-1.5 rounded-full transition-colors',
                  viewMode === 'list'
                    ? 'bg-muted text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <ListIcon size={16} />
              </button>
            </div>

            <div className="relative">
              <select className="appearance-none bg-card border border-border/50 rounded-full px-4 py-2 pr-8 text-sm font-semibold outline-none focus:border-primary transition-colors cursor-pointer text-foreground">
                <option>Sort by Trending</option>
                <option>Most Bookmarked</option>
                <option>Highest Rated</option>
                <option>Recently Added</option>
              </select>
              <ChevronDown
                size={14}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Invisible overlay to close dropdowns */}
      {activeDropdown && (
        <div className="fixed inset-0 z-40" onClick={() => setActiveDropdown(null)} />
      )}
    </div>
  );
}
