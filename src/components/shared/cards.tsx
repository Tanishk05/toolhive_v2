'use client';

import * as React from 'react';
import { cn } from '@/utils';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { HOVER_VARIANTS, VARIANTS } from '@/lib/motion';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Icon } from '../ui/icon';

// --- Base Domain Cards ---

export const GlassCard = React.forwardRef<
  HTMLDivElement,
  Omit<HTMLMotionProps<'div'>, 'children'> & { children?: React.ReactNode }
>(({ className, children, ...props }, ref) => (
  <motion.div
    ref={ref}
    className={cn(
      'rounded-2xl border border-border bg-background/40 text-card-foreground shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-xl relative overflow-hidden group',
      className
    )}
    variants={VARIANTS.fade}
    whileHover={HOVER_VARIANTS.lift}
    {...props}
  >
    <div className="absolute inset-0 rounded-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] pointer-events-none" />
    {children}
  </motion.div>
));
GlassCard.displayName = 'GlassCard';

export const GradientCard = React.forwardRef<
  HTMLDivElement,
  Omit<HTMLMotionProps<'div'>, 'children'> & { children?: React.ReactNode }
>(({ className, children, ...props }, ref) => (
  <motion.div
    ref={ref}
    className={cn(
      'relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-primary/5 to-transparent p-px shadow-sm hover:shadow-primary/10 transition-shadow',
      className
    )}
    whileHover={HOVER_VARIANTS.glow}
    {...props}
  >
    <div className="flex h-full w-full flex-col rounded-[15px] bg-card/90 backdrop-blur-xl">
      {children}
    </div>
  </motion.div>
));
GradientCard.displayName = 'GradientCard';

// --- Specific Domain Cards ---

export interface ToolCardProps {
  name: string;
  description: string;
  icon?: string;
  category?: string;
  isFeatured?: boolean;
}

export function ToolCard({ name, description, icon, category, isFeatured }: ToolCardProps) {
  return (
    <motion.div whileHover={HOVER_VARIANTS.lift} layout className="h-full">
      <Card className="h-full flex flex-col group relative overflow-hidden border-border/40 bg-card/40 backdrop-blur-sm shadow-sm hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:border-foreground/10 transition-all duration-300 rounded-2xl">
        <div className="absolute inset-0 rounded-2xl shadow-[inset_0_1px_1px_rgba(var(--foreground-rgb),0.05)] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              {icon ? <Icon name={icon as any} size={20} /> : <Icon name="Box" size={20} />}
            </div>
            <div>
              <CardTitle className="text-base font-semibold tracking-tight">{name}</CardTitle>
              {category && <p className="text-xs text-muted-foreground font-medium">{category}</p>}
            </div>
          </div>
          {isFeatured && (
            <Badge
              variant="success"
              className="h-5 rounded-sm px-1.5 text-[10px] font-semibold tracking-wider uppercase shadow-sm"
            >
              Featured
            </Badge>
          )}
        </CardHeader>
        <CardContent className="flex-1 relative z-10">
          <CardDescription className="line-clamp-2 mt-2 leading-relaxed">
            {description}
          </CardDescription>
        </CardContent>
        <CardFooter className="pt-0 relative z-10">
          <div className="flex w-full items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <span className="text-xs font-semibold text-primary tracking-wide">View Details</span>
            <Icon
              name="ArrowRight"
              size={14}
              className="text-primary translate-x-0 group-hover:translate-x-1 transition-transform"
            />
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
