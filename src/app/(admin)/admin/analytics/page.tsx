import * as React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Analytics, SearchHistory, UserActivity, User } from '@/models';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { GlassCard } from '@/components/shared/cards';

export const metadata = {
  title: 'Analytics | ToolHive Admin',
};

async function getAnalyticsSummary() {
  await connectToDatabase();

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(todayStart.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [totalViews, totalSearches, weeklyActiveUsers, recentSearches, topSearchedTerms] =
    await Promise.all([
      Analytics.aggregate([
        { $match: { metric: 'VIEW', date: { $gte: monthAgo } } },
        { $group: { _id: null, total: { $sum: '$count' } } },
      ]).then((r) => r[0]?.total ?? 0),

      SearchHistory.countDocuments({ createdAt: { $gte: monthAgo } }),

      UserActivity.distinct('userId', { createdAt: { $gte: weekAgo } }).then((ids) => ids.length),

      SearchHistory.find({}).sort({ createdAt: -1 }).limit(10).lean(),

      SearchHistory.aggregate([
        { $match: { createdAt: { $gte: monthAgo } } },
        { $group: { _id: '$query', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

  return {
    totalViews,
    totalSearches,
    weeklyActiveUsers,
    recentSearches,
    topSearchedTerms,
  };
}

export default async function AnalyticsPage() {
  const data = await getAnalyticsSummary();

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Platform Analytics</h2>
        <p className="text-muted-foreground">
          Live insights from MongoDB. For richer dashboards connect Google Analytics &amp; Clarity
          in Settings.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-3">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Page Views (30d)</h3>
            <Icon name="Eye" className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{data.totalViews.toLocaleString()}</div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Searches (30d)</h3>
            <Icon name="Search" className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{data.totalSearches.toLocaleString()}</div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Weekly Active Users</h3>
            <Icon name="Users" className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{data.weeklyActiveUsers.toLocaleString()}</div>
        </GlassCard>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Top Searches */}
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Top Searched Terms</CardTitle>
            <CardDescription>Most popular search queries this month.</CardDescription>
          </CardHeader>
          <CardContent>
            {data.topSearchedTerms.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No search data yet.</p>
            ) : (
              <div className="space-y-3">
                {data.topSearchedTerms.map((term: any, idx: number) => (
                  <div key={term._id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-muted-foreground w-5">{idx + 1}</span>
                      <span className="text-sm font-medium">{term._id}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{term.count} searches</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Searches */}
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Recent Searches</CardTitle>
            <CardDescription>Latest user search activity.</CardDescription>
          </CardHeader>
          <CardContent>
            {data.recentSearches.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No recent search activity.
              </p>
            ) : (
              <div className="space-y-3">
                {data.recentSearches.map((search: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Icon name="Search" className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-sm">{search.query}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {search.resultCount} results
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* External Analytics Note */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-6 flex items-start gap-4">
          <Icon name="ChartLine" className="h-6 w-6 text-primary mt-1" />
          <div>
            <h3 className="font-semibold">Google Analytics &amp; Microsoft Clarity</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Tracking scripts are installed globally. Replace the placeholder IDs in{' '}
              <code className="px-1 py-0.5 rounded bg-muted text-xs">
                Settings → Analytics Integrations
              </code>{' '}
              with your real GA4 Measurement ID and Clarity Project ID to enable full analytics.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
