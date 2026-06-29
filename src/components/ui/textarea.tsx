import * as React from 'react';
import { cn } from '@/utils';
import { motion, type HTMLMotionProps } from 'framer-motion';

export interface TextareaProps extends Omit<HTMLMotionProps<'textarea'>, 'className'> {
  className?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <motion.textarea
        className={cn(
          'flex min-h-[120px] w-full rounded-xl border border-input/50 bg-background/50 backdrop-blur-sm px-4 py-3 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-300 shadow-sm hover:border-input focus:bg-background',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

export { Textarea };
