'use client';

import React from 'react';
import { Check } from 'lucide-react';

interface FacetData {
  [field: string]: {
    [value: string]: number;
  };
}

interface SmartFiltersProps {
  facets: FacetData;
  activeFilters: Record<string, string[]>;
  onFilterChange: (field: string, value: string) => void;
}

export function SmartFilters({ facets, activeFilters, onFilterChange }: SmartFiltersProps) {
  if (!facets || Object.keys(facets).length === 0) {
    return null;
  }

  return (
    <div className="w-full space-y-8">
      {Object.entries(facets).map(([field, values]) => {
        // Only show facet blocks that have actual values
        if (Object.keys(values).length === 0) return null;

        // Sort by count descending
        const sortedValues = Object.entries(values).sort((a, b) => b[1] - a[1]);

        return (
          <div key={field} className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">
              {field}
            </h4>
            <div className="space-y-2">
              {sortedValues.slice(0, 10).map(([value, count]) => {
                const isActive = activeFilters[field]?.includes(value);

                return (
                  <button
                    key={value}
                    onClick={() => onFilterChange(field, value)}
                    className="w-full flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3 text-sm">
                      <div
                        className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors ${
                          isActive
                            ? 'bg-primary border-primary text-primary-foreground'
                            : 'border-border/50 bg-card group-hover:border-primary/50'
                        }`}
                      >
                        {isActive && <Check className="w-3 h-3" />}
                      </div>
                      <span
                        className={`capitalize ${isActive ? 'font-medium text-foreground' : 'text-muted-foreground group-hover:text-foreground transition-colors'}`}
                      >
                        {value.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground/60 bg-muted px-1.5 py-0.5 rounded-md">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
            {sortedValues.length > 10 && (
              <button className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors mt-2">
                + Show {sortedValues.length - 10} more
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
