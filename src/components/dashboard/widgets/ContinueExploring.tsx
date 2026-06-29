import * as React from 'react';
import Link from 'next/link';
import { History, ArrowRight } from 'lucide-react';
import { GlassCard } from '@/components/shared/cards';

export function ContinueExploring({ recentActivity }: { recentActivity: any[] }) {
  if (!recentActivity || recentActivity.length === 0) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <History className="h-5 w-5 text-primary" /> Continue Exploring
        </h2>
        <Link
          href="/dashboard/history"
          className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center"
        >
          View History <ArrowRight className="ml-1 h-3 w-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {recentActivity.slice(0, 4).map((activity) => {
          const item = activity.targetId;
          if (!item) return null;

          const linkBase =
            activity.targetType === 'Tool'
              ? '/tools'
              : activity.targetType === 'Workflow'
                ? '/workflows'
                : '/collections';

          return (
            <Link
              key={activity._id.toString()}
              href={`${linkBase}/${item.slug}`}
              className="block h-full"
            >
              <GlassCard className="p-6 h-full flex flex-col hover:border-primary/50 transition-all hover:-translate-y-1 hover:shadow-floating rounded-[1.5rem]">
                <div className="flex items-center gap-4 mb-4">
                  {item.logo ? (
                    <img
                      src={item.logo}
                      alt={item.name || item.title}
                      className="w-12 h-12 rounded-xl bg-background object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                      {(item.name || item.title)?.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-base line-clamp-1">{item.name || item.title}</h4>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mt-1">
                      {activity.targetType}
                    </p>
                  </div>
                </div>
              </GlassCard>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
