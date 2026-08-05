'use client';

import * as React from 'react';
import { Search, X, Command } from 'lucide-react';
import { cn } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface ToolSearchProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  size?: 'default' | 'large';
}

export function ToolSearch({
  value,
  onChange,
  className,
  placeholder = 'Search tools...',
  size = 'default',
}: ToolSearchProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isFocused, setIsFocused] = React.useState(false);

  // Keyboard shortcut: / to focus search
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape' && document.activeElement === inputRef.current) {
        onChange('');
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onChange]);

  const isLarge = size === 'large';

  return (
    <div className={cn('relative group', className)}>
      {/* Focus ring glow */}
      <div
        className={cn(
          'absolute -inset-px rounded-xl opacity-0 transition-opacity duration-300 pointer-events-none',
          isFocused && 'opacity-100'
        )}
        style={{
          background:
            'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.1), rgba(59,130,246,0.15))',
          filter: 'blur(8px)',
        }}
      />

      <div
        className={cn(
          'relative flex items-center rounded-xl border border-border bg-background transition-colors duration-200',
          isFocused && 'border-foreground/20',
          !isFocused && 'hover:border-foreground/10'
        )}
      >
        <Search
          className={cn(
            'shrink-0 text-muted-foreground/60 transition-colors duration-200',
            isFocused && 'text-foreground/70',
            isLarge ? 'ml-5 h-5 w-5' : 'ml-3.5 h-4 w-4'
          )}
        />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className={cn(
            'flex-1 bg-transparent text-foreground placeholder:text-muted-foreground/40 focus:outline-none',
            isLarge ? 'h-14 px-4 text-[15px]' : 'h-11 px-3 text-sm'
          )}
          aria-label="Search tools"
        />

        <div className={cn('flex items-center gap-1.5 shrink-0', isLarge ? 'pr-4' : 'pr-3')}>
          <AnimatePresence mode="wait">
            {value ? (
              <motion.button
                key="clear"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.1 }}
                onClick={() => {
                  onChange('');
                  inputRef.current?.focus();
                }}
                className="flex items-center justify-center w-6 h-6 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </motion.button>
            ) : (
              <motion.kbd
                key="shortcut"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="hidden sm:inline-flex items-center gap-0.5 rounded-md border border-border/60 bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground/60"
              >
                <span className="text-[10px]">/</span>
              </motion.kbd>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
