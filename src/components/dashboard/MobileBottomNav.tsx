'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/utils';
import { Home, Compass, Search, User as UserIcon, Command } from 'lucide-react';

const TABS = [
  { name: 'Home', href: '/dashboard', icon: Home },
  { name: 'Discover', href: '/discover', icon: Compass },
  { name: 'Cmd', href: '#cmd', icon: Command, isAction: true },
  { name: 'Search', href: '/search', icon: Search },
  { name: 'Profile', href: '/dashboard/profile', icon: UserIcon },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  // Handle Command Palette Trigger
  React.useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#cmd') {
        // Trigger the CmdK palette via custom event or simulating keydown
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
        window.history.replaceState(null, '', pathname); // remove hash
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [pathname]);

  return (
    <nav className="flex items-center justify-around px-2 py-2">
      {TABS.map((tab) => {
        const isActive = pathname === tab.href;
        const Icon = tab.icon;

        if (tab.isAction) {
          return (
            <Link
              key={tab.name}
              href={tab.href}
              className="flex -translate-y-4 flex-col items-center justify-center h-12 w-12 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/20"
            >
              <Icon className="h-5 w-5" />
            </Link>
          );
        }

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              'flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-colors',
              isActive
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
            )}
          >
            <Icon className={cn('h-5 w-5 mb-1', isActive && 'fill-primary/20')} />
            <span className="text-[10px] font-medium">{tab.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
