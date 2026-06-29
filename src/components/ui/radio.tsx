import * as React from 'react';
import { cn } from '@/utils';
import { motion } from 'framer-motion';

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  description?: string;
}

const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  ({ className, label, description, id, ...props }, ref) => {
    const generatedId = React.useId();
    const radioId = id || generatedId;

    return (
      <div className="flex items-start space-x-2">
        <div className="relative flex items-center justify-center pt-0.5">
          <input
            type="radio"
            id={radioId}
            ref={ref}
            className={cn(
              'peer h-4 w-4 shrink-0 appearance-none rounded-full border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 checked:border-primary transition-all duration-200',
              className
            )}
            {...props}
          />
          <span className="pointer-events-none absolute flex h-2.5 w-2.5 items-center justify-center rounded-full bg-primary opacity-0 transition-opacity peer-checked:opacity-100" />
        </div>
        {(label || description) && (
          <div className="grid gap-1.5 leading-none">
            {label && (
              <label
                htmlFor={radioId}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                {label}
              </label>
            )}
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
        )}
      </div>
    );
  }
);
Radio.displayName = 'Radio';

export { Radio };
