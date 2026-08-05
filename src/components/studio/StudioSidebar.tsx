'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Cloud,
  ChevronRight,
  ChevronDown,
  Zap,
  FolderOpen,
  Star,
  LayoutTemplate,
  Layers,
  Activity,
  Workflow,
  GitMerge,
  Store,
  Settings,
  User,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const WORKSPACE_ITEMS = [
  { label: 'New Project', href: '/studio', icon: Zap },
  { label: 'Recent Projects', href: '#', icon: FolderOpen },
  { label: 'Favorites', href: '#', icon: Star },
  { label: 'Templates', href: '#', icon: LayoutTemplate },
];

const APP_ITEMS = [
  { label: 'AI Stack Builder', href: '/studio/ai-stack-builder', icon: Layers },
  { label: 'Tech Stack Architect', href: '#', icon: Activity, disabled: true },
  { label: 'Workflow Generator', href: '#', icon: Workflow, disabled: true },
  { label: 'Migration Planner', href: '#', icon: GitMerge, disabled: true },
];

const PLATFORM_ITEMS = [
  { label: 'Marketplace', href: '/tools', icon: Store },
  { label: 'Settings', href: '#', icon: Settings },
];

function NavSection({
  title,
  items,
  collapsed,
}: {
  title: string;
  items: any[];
  collapsed?: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const pathname = usePathname();

  if (collapsed) {
    return (
      <div className="mb-4 space-y-1 px-1.5">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.disabled ? '#' : item.href}
              title={item.label}
              className={`flex items-center justify-center w-9 h-9 rounded-lg transition-all ${
                item.disabled
                  ? 'text-muted-foreground/30 cursor-not-allowed pointer-events-none'
                  : isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground/50 hover:bg-foreground/5 hover:text-foreground'
              }`}
              aria-label={item.label}
            >
              <item.icon className="w-4 h-4" />
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <div className="mb-6">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between w-full px-4 mb-2 group cursor-pointer"
      >
        <span className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-widest group-hover:text-foreground/80 transition-colors">
          {title}
        </span>
        <ChevronRight
          className={`w-3.5 h-3.5 text-muted-foreground/40 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="space-y-0.5 px-2 overflow-hidden"
          >
            {items.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.disabled ? '#' : item.href}
                  className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-[13px] font-medium transition-all group ${
                    item.disabled
                      ? 'text-muted-foreground/30 cursor-not-allowed pointer-events-none'
                      : isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground/70 hover:bg-foreground/5 hover:text-foreground'
                  }`}
                >
                  <item.icon
                    className={`w-4 h-4 transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground/50 group-hover:text-foreground/80'}`}
                  />
                  {item.label}
                </Link>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}

export function StudioSidebar({ user }: { user: any }) {
  return (
    <aside className="border-r border-border bg-background hidden md:flex flex-col h-screen shrink-0 relative z-40 w-12 lg:w-[260px] transition-all duration-200">
      {/* Brand Header */}
      <div className="h-14 flex items-center px-2 lg:px-4 shrink-0 border-b border-border justify-center lg:justify-start">
        <Link href="/studio" className="flex items-center gap-2.5 group">
          <div className="w-6 h-6 rounded-md bg-foreground/5 border border-foreground/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary shadow-sm transition-all shrink-0">
            <Cloud className="w-3.5 h-3.5 fill-current" />
          </div>
          <span className="font-semibold text-[14px] tracking-tight text-foreground/90 group-hover:text-foreground transition-colors hidden lg:inline">
            ToolHive
          </span>
          <span className="ml-auto text-[10px] font-bold text-muted-foreground/40 bg-foreground/5 px-1.5 py-0.5 rounded border border-border hidden lg:inline">
            STUDIO
          </span>
        </Link>
      </div>

      {/* Navigation - collapsed on md, expanded on lg */}
      <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
        {/* Icon-only mode (tablet) */}
        <div className="lg:hidden">
          <NavSection title="Workspace" items={WORKSPACE_ITEMS} collapsed />
          <NavSection title="Applications" items={APP_ITEMS} collapsed />
          <NavSection title="Platform" items={PLATFORM_ITEMS} collapsed />
        </div>

        {/* Full mode (desktop) */}
        <div className="hidden lg:block">
          <NavSection title="Workspace" items={WORKSPACE_ITEMS} />
          <NavSection title="Applications" items={APP_ITEMS} />
          <NavSection title="Platform" items={PLATFORM_ITEMS} />
        </div>
      </div>

      {/* User Profile */}
      <div className="p-2 lg:p-3 border-t border-border mt-auto bg-foreground/[0.01]">
        <button className="flex items-center gap-2.5 px-1 lg:px-2 py-1.5 w-full rounded-lg hover:bg-foreground/5 transition-colors group justify-center lg:justify-start">
          {user?.image ? (
            <img
              src={user.image}
              alt="User"
              className="w-6 h-6 rounded-md object-cover border border-foreground/10"
            />
          ) : (
            <div className="w-6 h-6 rounded-md bg-foreground/5 border border-foreground/10 flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-muted-foreground/70" />
            </div>
          )}
          <div className="overflow-hidden flex-1 text-left hidden lg:block">
            <p className="text-[13px] font-medium truncate text-foreground/80 group-hover:text-foreground transition-colors">
              {user?.name || 'Guest User'}
            </p>
          </div>
          <Settings className="w-3.5 h-3.5 text-muted-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity hidden lg:block" />
        </button>
      </div>
    </aside>
  );
}
