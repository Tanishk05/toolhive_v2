import * as React from 'react';
import Link from 'next/link';
import { Folder } from 'lucide-react';
import { cn } from '@/utils';

interface CategoryCardProps {
  category: any;
  className?: string;
  count?: number;
}

export function CategoryCard({ category, className, count }: CategoryCardProps) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className={cn(
        'group flex items-center justify-between rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:border-primary hover:bg-accent/50 hover:shadow-md',
        className
      )}
    >
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
          <Folder className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-semibold">{category.name}</h3>
          {category.description && (
            <p className="text-xs text-muted-foreground line-clamp-1">{category.description}</p>
          )}
        </div>
      </div>
      {count !== undefined && (
        <div className="flex h-6 items-center justify-center rounded-full bg-accent px-2 text-xs font-medium text-muted-foreground group-hover:bg-background">
          {count}
        </div>
      )}
    </Link>
  );
}
