import * as React from 'react';
import { auth } from '@/auth';
import { HistoryService } from '@/services/history.service';
import { History, Compass, Search } from 'lucide-react';
import { GlassCard } from '@/components/shared/cards';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

export const metadata = {
  title: 'Activity History - ToolHive',
};

export default async function HistoryDashboardPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const historyService = new HistoryService();
  const recentActivity = await historyService.getRecentActivity(session.user.id, 50);

  return (
    <div className="p-4 md:p-8 lg:p-12 max-w-4xl mx-auto space-y-12">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
          <History className="h-8 w-8 text-primary" /> Activity History
        </h1>
        <p className="text-muted-foreground">
          Your recent interactions, searches, and views across the platform.
        </p>
      </div>

      <div className="space-y-6">
        {recentActivity.length > 0 ? (
          <div className="relative border-l border-border/50 ml-4 space-y-8">
            {recentActivity.map((activity: any) => {
              const item = activity.targetId;
              if (!item) return null;

              const linkBase =
                activity.targetType === 'Tool'
                  ? '/tools'
                  : activity.targetType === 'Workflow'
                    ? '/workflows'
                    : '/collections';

              let Icon = Compass;
              if (activity.action === 'SEARCH') Icon = Search;

              return (
                <div key={activity._id.toString()} className="relative pl-8">
                  <div className="absolute -left-4 top-1 w-8 h-8 bg-background border border-border rounded-full flex items-center justify-center text-muted-foreground shadow-sm">
                    <Icon className="h-4 w-4" />
                  </div>

                  <p className="text-xs text-muted-foreground mb-2">
                    {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                  </p>

                  <Link href={`${linkBase}/${item.slug}`} className="block">
                    <GlassCard className="p-4 hover:border-primary/50 transition-colors">
                      <div className="flex items-center gap-4">
                        {item.logo ? (
                          <img
                            src={item.logo}
                            alt={item.name || item.title}
                            className="w-12 h-12 rounded-lg bg-background object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                            {(item.name || item.title)?.charAt(0)}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] uppercase tracking-wider bg-accent px-2 py-0.5 rounded text-muted-foreground">
                              {activity.action}
                            </span>
                            <span className="text-[10px] uppercase tracking-wider bg-accent px-2 py-0.5 rounded text-muted-foreground">
                              {activity.targetType}
                            </span>
                          </div>
                          <h4 className="font-semibold">{item.name || item.title}</h4>
                        </div>
                      </div>
                    </GlassCard>
                  </Link>
                </div>
              );
            })}
          </div>
        ) : (
          <section className="flex flex-col items-center justify-center py-24 text-center border rounded-3xl border-dashed bg-accent/5">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
              <History className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No history found</h3>
            <p className="text-muted-foreground max-w-md">
              You haven't explored any tools or workflows yet.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
