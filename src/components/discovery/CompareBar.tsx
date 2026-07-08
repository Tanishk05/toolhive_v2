'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Scale, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface CompareBarProps {
  selectedSlugs: string[];
  onRemove: (slug: string) => void;
  onClearAll: () => void;
}

export function CompareBar({ selectedSlugs, onRemove, onClearAll }: CompareBarProps) {
  const isVisible = selectedSlugs.length > 0;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-3xl px-4"
        >
          <div className="bg-card/90 backdrop-blur-2xl border border-primary/20 shadow-2xl shadow-primary/10 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Scale className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {selectedSlugs.length} / 4 Tools Selected
                </p>
                <div className="flex gap-2 mt-1">
                  {selectedSlugs.map((slug) => (
                    <div
                      key={slug}
                      className="flex items-center gap-1 bg-muted px-2 py-1 rounded-md text-xs font-medium text-muted-foreground group"
                    >
                      <span className="truncate max-w-[80px]">{slug}</span>
                      <button
                        onClick={() => onRemove(slug)}
                        className="hover:bg-background rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {/* Empty Slots */}
                  {Array.from({ length: 4 - selectedSlugs.length }).map((_, i) => (
                    <div
                      key={`empty-${i}`}
                      className="w-16 h-6 rounded-md border border-dashed border-border/50 opacity-50"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={onClearAll}
                className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors px-2 py-1"
              >
                Clear
              </button>
              <Link
                href={`/compare?tools=${selectedSlugs.join(',')}`}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  selectedSlugs.length >= 2
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25'
                    : 'bg-muted text-muted-foreground cursor-not-allowed'
                }`}
                onClick={(e) => selectedSlugs.length < 2 && e.preventDefault()}
              >
                Compare {selectedSlugs.length >= 2 && <ArrowRight className="w-4 h-4" />}
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
