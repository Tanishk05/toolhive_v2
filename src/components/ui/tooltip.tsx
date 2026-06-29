'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/utils';
import { VARIANTS } from '@/lib/motion';

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  delay?: number;
  className?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

export function Tooltip({ content, children, delay = 0.3, className, side = 'top' }: TooltipProps) {
  const [isVisible, setIsVisible] = React.useState(false);
  const timeoutRef = React.useRef<NodeJS.Timeout>(undefined);

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => setIsVisible(true), delay * 1000);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsVisible(false);
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            variants={VARIANTS.fade}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              'absolute z-50 px-3 py-1.5 text-xs font-medium text-popover-foreground bg-popover border border-border shadow-md rounded-md whitespace-nowrap pointer-events-none',
              {
                'bottom-full left-1/2 -translate-x-1/2 mb-2': side === 'top',
                'top-full left-1/2 -translate-x-1/2 mt-2': side === 'bottom',
                'left-full top-1/2 -translate-y-1/2 ml-2': side === 'right',
                'right-full top-1/2 -translate-y-1/2 mr-2': side === 'left',
              },
              className
            )}
            role="tooltip"
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
