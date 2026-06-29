'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/utils';
import { Spinner } from './spinner';
import { TAP_VARIANTS } from '@/lib/motion';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-semibold ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-95',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-medium hover:bg-primary/90 hover:shadow-floating',
        destructive: 'bg-danger text-danger-foreground shadow-soft hover:bg-danger/90',
        success: 'bg-success text-success-foreground shadow-soft hover:bg-success/90',
        outline:
          'border border-border/50 bg-background hover:bg-muted hover:text-foreground shadow-sm',
        secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
        ghost: 'hover:bg-muted hover:text-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
        glass:
          'bg-background/40 backdrop-blur-xl border border-border/50 hover:bg-background/60 hover:border-border text-foreground shadow-soft',
        gradient:
          'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-medium hover:opacity-90 hover:shadow-floating border-0',
      },
      size: {
        default: 'h-12 px-6 py-3 text-base',
        sm: 'h-10 rounded-lg px-4 text-sm',
        lg: 'h-14 rounded-2xl px-10 text-lg',
        icon: 'h-12 w-12',
        fab: 'h-16 w-16 rounded-full shadow-floating',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends
    Omit<HTMLMotionProps<'button'>, 'className' | 'children'>,
    VariantProps<typeof buttonVariants> {
  children?: React.ReactNode;
  asChild?: boolean;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, leftIcon, rightIcon, children, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        whileTap="press"
        variants={{ press: TAP_VARIANTS.press }}
        disabled={isLoading || props.disabled}
        {...props}
      >
        {isLoading && <Spinner className="mr-2" size="sm" />}
        {!isLoading && leftIcon && <span className="mr-2">{leftIcon}</span>}
        {children}
        {!isLoading && rightIcon && <span className="ml-2">{rightIcon}</span>}
      </motion.button>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
