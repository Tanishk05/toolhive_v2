import * as React from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { CommandCenter } from '@/components/admin/CommandCenter';

export const metadata = {
  title: {
    template: '%s | ToolHive Admin',
    default: 'Command Center | ToolHive Admin',
  },
  description: 'Enterprise administration panel for ToolHive.',
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  // Strict role check for Admin Panel access
  const allowedRoles = ['SUPER_ADMIN', 'PLATFORM_ADMIN', 'EDITOR', 'MODERATOR'];
  if (!session || !session.user || !allowedRoles.includes((session.user as any).role)) {
    redirect('/dashboard'); // Kick out standard users to the personal dashboard
  }

  const role = (session.user as any).role;

  return (
    <div className="flex min-h-screen w-full bg-background/50">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col border-r bg-card/50 backdrop-blur-xl sm:flex">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <Link href="/admin" className="flex items-center gap-2 font-semibold">
            <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center">
              <Icon name="Hexagon" className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-lg">ToolHive OS</span>
          </Link>
        </div>
        <div className="flex-1 overflow-auto py-2">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4 space-y-1">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 mt-4 px-2">
              Overview
            </div>
            <Link
              href="/admin"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
            >
              <Icon name="LayoutDashboard" className="h-4 w-4" />
              Dashboard
            </Link>
            <Link
              href="/admin/analytics"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
            >
              <Icon name="ChartLine" className="h-4 w-4" />
              Analytics
            </Link>

            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 mt-6 px-2">
              Content CMS
            </div>
            <Link
              href="/admin/tools"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
            >
              <Icon name="Wrench" className="h-4 w-4" />
              Tools
            </Link>
            <Link
              href="/admin/workflows"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
            >
              <Icon name="GitMerge" className="h-4 w-4" />
              Workflows
            </Link>
            <Link
              href="/admin/collections"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
            >
              <Icon name="Layers" className="h-4 w-4" />
              Collections
            </Link>
            <Link
              href="/admin/blog"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
            >
              <Icon name="FileText" className="h-4 w-4" />
              Blog Posts
            </Link>
            <Link
              href="/admin/media"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
            >
              <Icon name="Image" className="h-4 w-4" />
              Media Library
            </Link>

            {['SUPER_ADMIN', 'PLATFORM_ADMIN', 'MODERATOR'].includes(role) && (
              <>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 mt-6 px-2">
                  Community
                </div>
                <Link
                  href="/admin/users"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
                >
                  <Icon name="Users" className="h-4 w-4" />
                  Users
                </Link>
                <Link
                  href="/admin/moderation"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
                >
                  <Icon name="ShieldAlert" className="h-4 w-4" />
                  Moderation
                </Link>
              </>
            )}

            {['SUPER_ADMIN', 'PLATFORM_ADMIN'].includes(role) && (
              <>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 mt-6 px-2">
                  System
                </div>
                <Link
                  href="/admin/settings"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
                >
                  <Icon name="Settings" className="h-4 w-4" />
                  Settings
                </Link>
                <Link
                  href="/admin/feature-flags"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
                >
                  <Icon name="Flag" className="h-4 w-4" />
                  Feature Flags
                </Link>
                <Link
                  href="/admin/logs"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
                >
                  <Icon name="ScrollText" className="h-4 w-4" />
                  Audit Logs
                </Link>
              </>
            )}
          </nav>
        </div>
        <div className="mt-auto p-4">
          <div className="flex items-center gap-3 rounded-xl bg-accent/50 p-3 border border-border/50">
            <img
              src={session.user.image || ''}
              alt={session.user.name || ''}
              className="h-10 w-10 rounded-full"
            />
            <div className="flex flex-col">
              <span className="text-sm font-medium leading-none">{session.user.name}</span>
              <span className="text-xs text-muted-foreground mt-1 capitalize">
                {role.replace('_', ' ').toLowerCase()}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-64 w-full">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-xl px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
          <div className="flex-1">
            {/* Command Palette Trigger */}
            <div className="relative max-w-md">
              <Icon
                name="Search"
                className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"
              />
              <div className="flex h-9 w-full rounded-md border border-input bg-transparent px-9 py-2 text-sm shadow-sm transition-colors cursor-pointer text-muted-foreground hover:border-primary/50">
                <span>Search or jump to...</span>
                <span className="absolute right-2.5 top-2 text-xs bg-muted px-1.5 rounded text-muted-foreground">
                  ⌘K
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="rounded-full" asChild>
              <Link href="/dashboard">
                <Icon name="ExternalLink" className="h-5 w-5 text-muted-foreground" />
              </Link>
            </Button>
            <Button variant="outline" size="sm" className="hidden md:flex">
              <Icon name="Plus" className="h-4 w-4 mr-2" /> New Tool
            </Button>
          </div>
        </header>
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          {children}
        </main>
      </div>
      <CommandCenter />
    </div>
  );
}
