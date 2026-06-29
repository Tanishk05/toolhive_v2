'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/utils';
import { VARIANTS } from '@/lib/motion';

export interface HoverCardProps {
  trigger: React.ReactNode;
  content: React.ReactNode;
  className?: string;
  delay?: number;
}

export function HoverCard({ trigger, content, className, delay = 0.2 }: HoverCardProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const timeoutRef = React.useRef<NodeJS.Timeout>(undefined);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setIsOpen(true), delay * 1000);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setIsOpen(false), 300); // 300ms grace period
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div>{trigger}</div>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={VARIANTS.slideDown}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              'absolute left-1/2 top-full z-50 mt-2 w-64 -translate-x-1/2 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none',
              className
            )}
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
