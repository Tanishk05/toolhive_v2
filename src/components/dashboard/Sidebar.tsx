'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/utils';
import {
  Home,
  Compass,
  Search,
  Layers,
  FolderHeart,
  History,
  Bell,
  Settings,
  User as UserIcon,
  LogOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { signOut } from 'next-auth/react';

const MAIN_LINKS = [
  { name: 'Workspace', href: '/dashboard', icon: Home },
  { name: 'Discover', href: '/discover', icon: Compass },
  { name: 'Search', href: '/search', icon: Search },
];

const LIBRARY_LINKS = [
  { name: 'My Collections', href: '/dashboard/collections', icon: Layers },
  { name: 'Bookmarks', href: '/dashboard/bookmarks', icon: FolderHeart },
  { name: 'History', href: '/dashboard/history', icon: History },
];

const ACCOUNT_LINKS = [
  { name: 'Notifications', href: '/dashboard/notifications', icon: Bell },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  { name: 'Profile', href: '/dashboard/profile', icon: UserIcon },
];

export function Sidebar({ user }: { user: any }) {
  const pathname = usePathname();

  const renderLinks = (links: any[], label?: string) => (
    <div className="mb-6">
      {label && (
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-4">
          {label}
        </p>
      )}
      <ul className="space-y-1 px-2">
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                <Icon
                  className={cn('h-5 w-5', isActive ? 'text-primary' : 'text-muted-foreground')}
                />
                {link.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div className="flex h-full flex-col">
      <div className="h-16 flex items-center px-6 mb-4 shrink-0">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-bold text-xl tracking-tight"
        >
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
            TH
          </div>
          ToolHive
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pb-6">
        {renderLinks(MAIN_LINKS)}
        {renderLinks(LIBRARY_LINKS, 'Your Library')}
        {renderLinks(ACCOUNT_LINKS, 'Account')}
      </div>

      <div className="shrink-0 p-4 border-t border-border/50">
        <div className="flex items-center justify-between px-2 mb-2">
          <div className="flex items-center gap-3 overflow-hidden">
            {user.image ? (
              <img
                src={user.image}
                alt={user.name}
                className="h-8 w-8 rounded-full border border-border"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                {user.name?.[0] || 'U'}
              </div>
            )}
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 mt-2"
          onClick={() => signOut({ callbackUrl: '/' })}
        >
          <LogOut className="h-4 w-4 mr-3" />
          Log Out
        </Button>
      </div>
    </div>
  );
}
