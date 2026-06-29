'use client';

import * as React from 'react';
import { cn } from '@/utils';
import { Icon } from '../ui/icon';
import { motion } from 'framer-motion';

// --- Top Navigation ---
export function TopNav({ className, children }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60',
        className
      )}
    >
      <div className="container flex h-16 items-center px-4 sm:px-8 max-w-7xl mx-auto">
        {children}
      </div>
    </header>
  );
}

// --- Sidebar Navigation ---
export function Sidebar({ className, children }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-background lg:flex',
        className
      )}
    >
      <div className="flex h-full flex-col overflow-y-auto py-4">{children}</div>
    </aside>
  );
}

// --- Bottom Navigation (Mobile) ---
export interface BottomNavItemProps {
  label: string;
  icon: any;
  isActive?: boolean;
  onClick?: () => void;
}

export function BottomNav({
  items,
  className,
}: {
  items: BottomNavItemProps[];
  className?: string;
}) {
  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t bg-background/80 backdrop-blur-md pb-safe lg:hidden',
        className
      )}
    >
      {items.map((item, idx) => (
        <button
          key={idx}
          className="flex flex-col items-center justify-center w-full h-full text-muted-foreground hover:text-foreground transition-colors"
          onClick={item.onClick}
        >
          <div className="relative flex flex-col items-center justify-center p-1">
            <Icon name={item.icon} size={24} className={cn(item.isActive && 'text-primary')} />
            {item.isActive && (
              <motion.div
                layoutId="bottom-nav-active"
                className="absolute -bottom-1 h-1 w-1 rounded-full bg-primary"
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              />
            )}
          </div>
          <span className={cn('text-[10px] mt-1 font-medium', item.isActive && 'text-primary')}>
            {item.label}
          </span>
        </button>
      ))}
    </nav>
  );
}
