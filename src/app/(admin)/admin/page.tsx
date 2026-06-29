import * as React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { User, Tool, Workflow, Collection, Review, Blog } from '@/models';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { GlassCard } from '@/components/shared/cards';

export const metadata = {
  title: 'Dashboard Overview | ToolHive Admin',
};

async function getStats() {
  await connectToDatabase();

  const [
    totalUsers,
    newUsersToday,
    totalTools,
    publishedTools,
    totalWorkflows,
    totalCollections,
    totalBlogs,
    pendingReviews,
  ] = await Promise.all([
    User.countDocuments({ isDeleted: false }),
    User.countDocuments({
      isDeleted: false,
      createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    }),
    Tool.countDocuments({ isDeleted: false }),
    Tool.countDocuments({ isDeleted: false, status: 'PUBLISHED' }),
    Workflow.countDocuments({ isDeleted: false, status: 'PUBLISHED' }),
    Collection.countDocuments({ isDeleted: false }),
    Blog.countDocuments({ isDeleted: false }),
    Review.countDocuments({ moderationStatus: 'PENDING' }),
  ]);

  return {
    totalUsers,
    newUsersToday,
    totalTools,
    publishedTools,
    totalWorkflows,
    totalCollections,
    totalBlogs,
    pendingReviews,
  };
}

export default async function AdminDashboardPage() {
  const stats = await getStats();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard Overview</h2>
        <p className="text-muted-foreground mt-2">
          Welcome to the ToolHive Control Center. Here's what's happening today.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <GlassCard className="p-6">
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Total Users</h3>
            <Icon name="Users" className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
            <p className="text-xs text-success flex items-center gap-1 mt-1">
              <Icon name="ArrowUpRight" className="h-3 w-3" />+{stats.newUsersToday} today
            </p>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Published Tools</h3>
            <Icon name="Wrench" className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <div className="text-2xl font-bold">{stats.publishedTools.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">out of {stats.totalTools} total</p>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Live Workflows</h3>
            <Icon name="GitMerge" className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <div className="text-2xl font-bold">{stats.totalWorkflows.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Active automation guides</p>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Pending Moderation</h3>
            <Icon name="ShieldAlert" className="h-4 w-4 text-warning" />
          </div>
          <div>
            <div className="text-2xl font-bold">{stats.pendingReviews.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Reviews awaiting approval</p>
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 bg-card/50 backdrop-blur-sm border-white/10">
          <CardHeader>
            <CardTitle>Platform Growth</CardTitle>
          </CardHeader>
          <CardContent className="pl-2 flex items-center justify-center h-[300px] text-muted-foreground border-dashed border-2 rounded-xl mx-6 mb-6">
            <div className="flex flex-col items-center">
              <Icon name="ChartLine" className="h-8 w-8 mb-2 opacity-50" />
              <span>Chart integration pending Step 7</span>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3 bg-card/50 backdrop-blur-sm border-white/10">
          <CardHeader>
            <CardTitle>Content Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              <div className="flex items-center">
                <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary mr-4">
                  <Icon name="Wrench" className="h-4 w-4" />
                </div>
                <div className="space-y-1 flex-1">
                  <p className="text-sm font-medium leading-none">Tools</p>
                  <p className="text-sm text-muted-foreground">Software directory listings</p>
                </div>
                <div className="font-medium">{stats.totalTools}</div>
              </div>
              <div className="flex items-center">
                <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary mr-4">
                  <Icon name="Layers" className="h-4 w-4" />
                </div>
                <div className="space-y-1 flex-1">
                  <p className="text-sm font-medium leading-none">Collections</p>
                  <p className="text-sm text-muted-foreground">Curated tech stacks</p>
                </div>
                <div className="font-medium">{stats.totalCollections}</div>
              </div>
              <div className="flex items-center">
                <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary mr-4">
                  <Icon name="FileText" className="h-4 w-4" />
                </div>
                <div className="space-y-1 flex-1">
                  <p className="text-sm font-medium leading-none">Blog Posts</p>
                  <p className="text-sm text-muted-foreground">Articles & guides</p>
                </div>
                <div className="font-medium">{stats.totalBlogs}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
