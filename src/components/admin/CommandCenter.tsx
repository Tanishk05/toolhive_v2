'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  Search,
  LayoutDashboard,
  Wrench,
  GitMerge,
  Layers,
  FileText,
  Image as ImageIcon,
  Users,
  ShieldAlert,
  Settings,
  Flag,
  ScrollText,
  Plus,
} from 'lucide-react';

export function CommandCenter() {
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
              No results found. Try searching for a command.
            </Command.Empty>

            <Command.Group
              heading="Quick Actions"
              className="text-xs font-semibold text-muted-foreground p-2"
            >
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/tools/new'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <Plus className="h-4 w-4" /> Create New Tool
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/workflows/new'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <Plus className="h-4 w-4" /> Create New Workflow
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/blog/new'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <Plus className="h-4 w-4" /> Create New Blog Post
              </Command.Item>
            </Command.Group>

            <Command.Group
              heading="Navigation"
              className="text-xs font-semibold text-muted-foreground p-2 mt-2"
            >
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/tools'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <Wrench className="h-4 w-4" /> Tools CMS
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/workflows'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <GitMerge className="h-4 w-4" /> Workflows CMS
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/collections'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <Layers className="h-4 w-4" /> Collections CMS
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/blog'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <FileText className="h-4 w-4" /> Blog CMS
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/media'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <ImageIcon className="h-4 w-4" /> Media Library
              </Command.Item>
            </Command.Group>

            <Command.Group
              heading="Community & System"
              className="text-xs font-semibold text-muted-foreground p-2 mt-2"
            >
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/users'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <Users className="h-4 w-4" /> User Management
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/moderation'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <ShieldAlert className="h-4 w-4" /> Moderation Center
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/settings'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <Settings className="h-4 w-4" /> Settings
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/feature-flags'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <Flag className="h-4 w-4" /> Feature Flags
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/admin/logs'))}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-accent cursor-pointer aria-selected:bg-accent aria-selected:text-primary"
              >
                <ScrollText className="h-4 w-4" /> Audit Logs
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
