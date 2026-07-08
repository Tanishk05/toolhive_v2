import * as React from 'react';
import { icons } from 'lucide-react';
import { cn } from '@/utils';

export type IconName = keyof typeof icons;

export interface IconProps extends React.SVGAttributes<SVGElement> {
  name: IconName;
  size?: number | string;
  className?: string;
}

export const Icon = React.forwardRef<SVGSVGElement, IconProps>(
  ({ name, size = 24, className, ...props }, ref) => {
    if (!name) return null;

    const LucideIcon = icons[name];

    if (!LucideIcon) {
      console.warn(`Icon "${name}" does not exist in lucide-react.`);
      return null;
    }

    return (
      <LucideIcon
        ref={ref}
        size={size}
        className={cn('shrink-0 transition-all duration-200', className)}
        {...props}
      />
    );
  }
);
Icon.displayName = 'Icon';
