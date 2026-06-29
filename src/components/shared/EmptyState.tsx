'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { VARIANTS } from '@/lib/motion';
import { Icon } from '@/components/ui/icon';

export interface SuggestedAction {
  label: string;
  href: string;
  icon?: string;
}

export function EmptyState({
  title,
  description,
  icon = 'Inbox',
  action,
  suggestedActions = [],
}: {
  title: string;
  description: string;
  icon?: string;
  action?: React.ReactNode;
  suggestedActions?: SuggestedAction[];
}) {
  return (
    <motion.div
      variants={VARIANTS.fade}
      initial="hidden"
      animate="visible"
      className="flex min-h-[400px] flex-col items-center justify-center rounded-3xl border border-dashed border-border/40 bg-card/10 p-8 text-center"
    >
      <div className="mx-auto flex max-w-[500px] flex-col items-center justify-center text-center">
        <motion.div
          className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-muted/40 mb-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
          whileHover={{ scale: 1.05, rotate: 5 }}
          whileTap={{ scale: 0.95 }}
        >
          <Icon name={icon as any} size={40} className="text-muted-foreground" />
        </motion.div>
        <h2 className="text-2xl font-bold tracking-tight mb-2 text-foreground">{title}</h2>
        <p className="mb-8 text-base text-muted-foreground leading-relaxed">{description}</p>

        {action && (
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mb-8 w-full sm:w-auto"
          >
            {action}
          </motion.div>
        )}

        {suggestedActions.length > 0 && (
          <div className="w-full mt-2 pt-8 border-t border-border/30">
            <p className="text-sm font-medium text-muted-foreground mb-4">
              You might want to explore:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {suggestedActions.map((item, index) => (
                <motion.a
                  key={index}
                  href={item.href}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-background border border-white/5 text-sm font-medium text-muted-foreground hover:text-foreground hover:border-white/10 hover:shadow-md transition-all duration-300"
                >
                  {item.icon && <Icon name={item.icon as any} size={14} />}
                  {item.label}
                </motion.a>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
