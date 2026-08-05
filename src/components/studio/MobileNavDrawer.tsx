'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import {
  Cloud,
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

function NavGroup({
  title,
  items,
  onClose,
}: {
  title: string;
  items: typeof WORKSPACE_ITEMS;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="mb-6">
      <span className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-widest px-3 mb-2 block">
        {title}
      </span>
      <nav className="space-y-0.5">
        {items.map((item) => {
          const isActive = pathname === item.href;
          const isDisabled = 'disabled' in item && (item as any).disabled === true;
          return (
            <Link
              key={item.label}
              href={isDisabled ? '#' : item.href}
              onClick={() => !isDisabled && onClose()}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-[14px] font-medium transition-all min-h-[44px] ${
                isDisabled
                  ? 'text-muted-foreground/30 cursor-not-allowed pointer-events-none'
                  : isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground/70 hover:bg-foreground/5 hover:text-foreground active:scale-[0.98]'
              }`}
              aria-label={item.label}
              aria-disabled={isDisabled}
            >
              <item.icon
                className={`w-5 h-5 shrink-0 ${
                  isActive ? 'text-primary' : 'text-muted-foreground/50'
                }`}
              />
              {item.label}
              {isDisabled && (
                <span className="ml-auto text-[9px] font-bold uppercase tracking-wider bg-foreground/5 px-1.5 py-0.5 rounded text-muted-foreground/40">
                  Soon
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user?: any;
}

export function MobileNavDrawer({ isOpen, onClose, user }: MobileNavDrawerProps) {
  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="left"
        className="w-[300px] bg-background border-r border-border p-0 flex flex-col"
      >
        <SheetHeader className="p-4 border-b border-border">
          <SheetTitle asChild>
            <Link href="/studio" className="flex items-center gap-2.5" onClick={onClose}>
              <div className="w-7 h-7 rounded-lg bg-foreground/5 border border-foreground/10 flex items-center justify-center text-primary">
                <Cloud className="w-4 h-4 fill-current" />
              </div>
              <span className="font-semibold text-[15px] tracking-tight text-foreground/90">
                ToolHive
              </span>
              <span className="text-[10px] font-bold text-muted-foreground/40 bg-foreground/5 px-1.5 py-0.5 rounded border border-border">
                STUDIO
              </span>
            </Link>
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-4 px-2 no-scrollbar">
          <NavGroup title="Workspace" items={WORKSPACE_ITEMS} onClose={onClose} />
          <NavGroup title="Applications" items={APP_ITEMS} onClose={onClose} />
          <NavGroup title="Platform" items={PLATFORM_ITEMS} onClose={onClose} />
        </div>

        {/* User Profile */}
        <div className="p-3 border-t border-border bg-foreground/[0.01]">
          <button
            className="flex items-center gap-3 px-3 py-3 w-full rounded-xl hover:bg-foreground/5 transition-colors min-h-[44px]"
            aria-label="User profile"
          >
            {user?.image ? (
              <img
                src={user.image}
                alt="User"
                className="w-7 h-7 rounded-lg object-cover border border-foreground/10"
              />
            ) : (
              <div className="w-7 h-7 rounded-lg bg-foreground/5 border border-foreground/10 flex items-center justify-center">
                <User className="w-4 h-4 text-muted-foreground/70" />
              </div>
            )}
            <div className="overflow-hidden flex-1 text-left">
              <p className="text-[14px] font-medium truncate text-foreground/80">
                {user?.name || 'Guest User'}
              </p>
            </div>
            <Settings className="w-4 h-4 text-muted-foreground/40" />
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
