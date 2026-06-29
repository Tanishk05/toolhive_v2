'use client';

import * as React from 'react';
import { cn } from '@/utils';
import { motion, type HTMLMotionProps } from 'framer-motion';

export interface InputProps extends Omit<HTMLMotionProps<'input'>, 'className' | 'type'> {
  type?: React.InputHTMLAttributes<HTMLInputElement>['type'];
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, leftIcon, rightIcon, ...props }, ref) => {
    return (
      <div className="relative flex w-full items-center">
        {leftIcon && (
          <div className="absolute left-3 flex items-center justify-center text-muted-foreground">
            {leftIcon}
          </div>
        )}
        <motion.input
          type={type}
          className={cn(
            'flex h-12 w-full rounded-xl border border-input/50 bg-background/50 backdrop-blur-sm px-4 py-3 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-300 shadow-sm hover:border-input focus:bg-background',
            leftIcon && 'pl-11',
            rightIcon && 'pr-11',
            className
          )}
          ref={ref}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3 flex items-center justify-center text-muted-foreground">
            {rightIcon}
          </div>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input };
