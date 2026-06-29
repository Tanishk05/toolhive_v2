'use client';

import * as React from 'react';
import { cn } from '@/utils';
import { motion } from 'framer-motion';

export interface ThreeCanvasProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export function ThreeCanvas({ className, children, ...props }: ThreeCanvasProps) {
  // Real implementation will dynamically import @react-three/fiber Canvas
  return (
    <div className={cn('relative w-full h-full bg-muted/20 overflow-hidden', className)} {...props}>
      <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/50 text-sm font-mono">
        [Three.js Canvas Placeholder]
      </div>
      {children}
    </div>
  );
}

export function HeroScenePlaceholder({ className }: { className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className={cn(
        'w-full h-[500px] rounded-2xl border bg-gradient-to-br from-background to-muted/50',
        className
      )}
    >
      <ThreeCanvas />
    </motion.div>
  );
}
