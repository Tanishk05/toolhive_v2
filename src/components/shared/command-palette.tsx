'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/utils';
import { Icon } from '../ui/icon';
import { VARIANTS } from '@/lib/motion';
import { useGlobalShortcuts } from '@/hooks/useGlobalShortcuts';
import { searchFreeTools } from '@/config/free-tools';
import * as LucideIcons from 'lucide-react';
import { Sparkles } from 'lucide-react';

export function CommandPalette() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');

  const openPalette = React.useCallback(() => setIsOpen(true), []);
  const closePalette = React.useCallback(() => setIsOpen(false), []);

  // Initialize global shortcuts
  useGlobalShortcuts(openPalette);

  // Listen for custom event from Floating Dock or other components
  React.useEffect(() => {
    const handleCustomOpen = () => openPalette();
    window.addEventListener('open-command-palette', handleCustomOpen);
    return () => window.removeEventListener('open-command-palette', handleCustomOpen);
  }, [openPalette]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePalette();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closePalette]);

  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isOpen]);

  // Search free tools
  const freeToolResults = search.trim() ? searchFreeTools(search).slice(0, 5) : [];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] sm:pt-[15vh]">
          {/* Backdrop */}
          <motion.div
            variants={VARIANTS.fade}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 bg-background/80 backdrop-blur-md"
            onClick={closePalette}
          />

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
            className={cn(
              'relative z-[100] w-[95%] max-w-2xl overflow-hidden rounded-2xl border border-border bg-background/95 backdrop-blur-2xl shadow-[0_20px_60px_-10px_rgba(0,0,0,0.5)]'
            )}
          >
            <div className="flex items-center border-b border-border/50 px-4">
              <Icon name="Search" className="mr-3 text-primary" size={22} />
              <input
                autoFocus
                type="text"
                className="flex h-16 w-full bg-transparent py-3 text-lg outline-none placeholder:text-muted-foreground/60"
                placeholder="Search tools, workflows, collections..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="flex items-center gap-1 rounded-md border border-border/50 bg-muted/50 px-2 py-1 text-xs font-semibold text-muted-foreground ml-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
                ESC
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {search.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-4">
                    <Icon name="Command" size={24} />
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-foreground mb-2">
                    What do you want to accomplish?
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                    Type a command or search to navigate ToolHive. You can also use shortcuts like{' '}
                    <kbd className="bg-muted px-1 py-0.5 rounded text-xs font-mono">G</kbd> then{' '}
                    <kbd className="bg-muted px-1 py-0.5 rounded text-xs font-mono">D</kbd> for the
                    dashboard.
                  </p>
                </div>
              ) : freeToolResults.length > 0 ? (
                <div className="space-y-1">
                  <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Free Tools
                  </div>
                  {freeToolResults.map((tool) => {
                    const ToolIcon = (LucideIcons as any)[tool.icon] || Sparkles;
                    return (
                      <button
                        key={tool.slug}
                        onClick={() => {
                          closePalette();
                          setSearch('');
                          window.location.href = `/free-tools/${tool.slug}`;
                        }}
                        className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-muted/50 transition-colors text-left"
                      >
                        <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                          <ToolIcon className="h-4.5 w-4.5 text-foreground" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-sm text-foreground">{tool.name}</div>
                          <div className="text-xs text-muted-foreground truncate">
                            {tool.tagline}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-sm text-muted-foreground flex flex-col items-center">
                  <Icon name="SearchX" size={32} className="mb-4 opacity-50" />
                  <p className="text-lg font-medium text-foreground">
                    No results found for &quot;{search}&quot;
                  </p>
                  <p className="mt-2">Try adjusting your search or browse the directory.</p>
                </div>
              )}
            </div>

            <div className="border-t border-border/50 bg-card/50 p-3 text-xs text-muted-foreground font-medium flex justify-between items-center px-4">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <Icon name="ArrowDown" size={12} /> Navigate
                </span>
                <span className="flex items-center gap-1.5">
                  <Icon name="CornerDownLeft" size={12} /> Select
                </span>
              </div>
              <span>ToolHive OS v5</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
