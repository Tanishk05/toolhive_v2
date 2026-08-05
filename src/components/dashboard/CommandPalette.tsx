'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  Search,
  Compass,
  Layers,
  FolderHeart,
  History,
  Settings,
  User as UserIcon,
  Wrench,
  Sparkles,
} from 'lucide-react';
import { FREE_TOOLS } from '@/config/free-tools';
import { REGISTRY_ITEMS } from '@/registry';

export function CommandPalette() {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const runCommand = React.useCallback((command: () => void) => {
    setOpen(false);
    command();
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm flex items-start justify-center pt-[20vh]"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-card border border-border shadow-2xl rounded-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command className="w-full" label="Global Command Menu">
          <div className="flex items-center border-b border-border px-4 py-3">
            <Search className="h-5 w-5 text-muted-foreground mr-3" />
            <Command.Input
              autoFocus
              placeholder="Search tools, navigate workspace, or type a command..."
              className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground"
            />
            <div className="text-xs text-muted-foreground px-2 py-1 bg-accent rounded">ESC</div>
          </div>

          <Command.List className="max-h-[60vh] overflow-y-auto p-2 custom-scrollbar">
            <Command.Empty className="p-6 text-center text-muted-foreground">
              No results found. Try searching for a tool or action.
            </Command.Empty>

            <Command.Group
              heading="Navigation"
              className="text-xs font-semibold text-muted-foreground p-2"
            >
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <Compass className="h-4 w-4" /> Workspace Home
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/discover'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <Search className="h-4 w-4" /> Discover Ecosystem
              </Command.Item>
            </Command.Group>

            <Command.Group
              heading="Free Tools"
              className="text-xs font-semibold text-muted-foreground p-2 mt-2"
            >
              {FREE_TOOLS.map((tool) => (
                <Command.Item
                  key={tool.slug}
                  onSelect={() => runCommand(() => router.push(`/free-tools/${tool.slug}`))}
                  className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
                >
                  <Wrench className="h-4 w-4" /> {tool.name}
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group
              heading="Ecosystem Registry"
              className="text-xs font-semibold text-muted-foreground p-2 mt-2"
            >
              {REGISTRY_ITEMS.map((item) => (
                <Command.Item
                  key={item.id}
                  onSelect={() =>
                    runCommand(() => router.push(`/${item.type.toLowerCase()}s/${item.slug}`))
                  }
                  className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
                >
                  <Sparkles className="h-4 w-4" /> {item.name}
                  <span className="ml-auto text-xs opacity-50">{item.type}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group
              heading="Library"
              className="text-xs font-semibold text-muted-foreground p-2 mt-2"
            >
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard/collections'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <Layers className="h-4 w-4" /> My Collections
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard/bookmarks'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <FolderHeart className="h-4 w-4" /> Bookmarks
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard/history'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <History className="h-4 w-4" /> History
              </Command.Item>
            </Command.Group>

            <Command.Group
              heading="Account"
              className="text-xs font-semibold text-muted-foreground p-2 mt-2"
            >
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard/settings'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <Settings className="h-4 w-4" /> Settings
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard/profile'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <UserIcon className="h-4 w-4" /> Profile
              </Command.Item>
            </Command.Group>

            {/* In a real implementation, we would fetch dynamic search results here via SWR or debounced fetch */}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
