import React from 'react';

interface MarketplaceGridProps {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  columns?: 3 | 4;
}

export function MarketplaceGrid({ title, children, action, columns = 3 }: MarketplaceGridProps) {
  return (
    <section className="mb-24">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
        {action && <div>{action}</div>}
      </div>

      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-${columns} gap-6`}>
        {children}
      </div>
    </section>
  );
}

interface MarketplaceCarouselProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}

export function MarketplaceCarousel({
  title,
  description,
  children,
  action,
}: MarketplaceCarouselProps) {
  return (
    <section className="mb-24 overflow-hidden">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-2">{title}</h2>
          {description && <p className="text-muted-foreground">{description}</p>}
        </div>
        {action && <div className="shrink-0 ml-4">{action}</div>}
      </div>

      <div className="flex overflow-x-auto gap-6 pb-6 pt-2 px-2 -mx-2 snap-x no-scrollbar">
        {React.Children.map(children, (child) => (
          <div className="w-[300px] md:w-[350px] shrink-0 snap-start">{child}</div>
        ))}
      </div>
    </section>
  );
}
