import * as React from 'react';
import { cn } from '@/utils';
import { motion } from 'framer-motion';

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  // Additional props can be added here if needed
}

const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ className, min = 0, max = 100, value, onChange, ...props }, ref) => {
    // Fallback for visual progress if uncontrolled, but typically should be controlled
    const percentage = value
      ? ((Number(value) - Number(min)) / (Number(max) - Number(min))) * 100
      : 0;

    return (
      <div className="relative flex w-full touch-none select-none items-center">
        <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary">
          <div className="absolute h-full bg-primary" style={{ width: `${percentage}%` }} />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={onChange}
          ref={ref}
          className={cn(
            'absolute h-full w-full appearance-none bg-transparent opacity-0 cursor-pointer',
            className
          )}
          {...props}
        />
        {/* Custom Thumb visual */}
        <motion.div
          className="pointer-events-none absolute h-5 w-5 rounded-full border-2 border-primary bg-background ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
          style={{ left: `calc(${percentage}% - 10px)` }}
          layout
        />
      </div>
    );
  }
);
Slider.displayName = 'Slider';

export { Slider };
