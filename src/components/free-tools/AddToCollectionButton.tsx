'use client';

import * as React from 'react';
import { FolderPlus, Check, Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { cn } from '@/utils';
import { useToolAnalytics } from '@/hooks/useToolAnalytics';

interface Collection {
  _id: string;
  name: string;
  toolSlugs: string[];
}

interface AddToCollectionButtonProps {
  toolSlug: string;
  collections: Collection[];
  onCollectionsChange?: () => void;
  className?: string;
}

export function AddToCollectionButton({
  toolSlug,
  collections,
  onCollectionsChange,
  className,
}: AddToCollectionButtonProps) {
  const { data: session } = useSession();
  const [isCreating, setIsCreating] = React.useState(false);
  const [newName, setNewName] = React.useState('');
  const [loadingId, setLoadingId] = React.useState<string | null>(null);
  const { trackCollectionAdd } = useToolAnalytics(toolSlug);

  const handleToggleTool = async (collection: Collection) => {
    if (!session?.user) {
      toast.error('Please sign in to manage collections');
      return;
    }

    setLoadingId(collection._id);
    const isInCollection = collection.toolSlugs.includes(toolSlug);

    try {
      if (isInCollection) {
        await fetch(`/api/free-tools/collections/${collection._id}/tools`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ toolSlug }),
        });
        toast.success(`Removed from "${collection.name}"`);
      } else {
        await fetch(`/api/free-tools/collections/${collection._id}/tools`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ toolSlug }),
        });
        toast.success(`Added to "${collection.name}"`);
        trackCollectionAdd(collection._id);
      }
      onCollectionsChange?.();
    } catch {
      toast.error('Failed to update collection');
    } finally {
      setLoadingId(null);
    }
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setIsCreating(true);
    try {
      const res = await fetch('/api/free-tools/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || 'Failed to create collection');
        return;
      }

      toast.success(`Created "${newName.trim()}"`);
      setNewName('');
      onCollectionsChange?.();
    } catch {
      toast.error('Failed to create collection');
    } finally {
      setIsCreating(false);
    }
  };

  if (!session?.user) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className={cn('group', className)}
        onClick={() => {
          toast.error('Please sign in to manage collections', {
            action: {
              label: 'Sign In',
              onClick: () => {
                window.location.href = '/login';
              },
            },
          });
        }}
        aria-label="Add to collection"
      >
        <FolderPlus className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn('group', className)}
          aria-label="Add to collection"
        >
          <FolderPlus className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
          Add to Collection
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {collections.length === 0 ? (
          <div className="px-2 py-3 text-sm text-muted-foreground text-center">
            No collections yet
          </div>
        ) : (
          collections.map((col) => {
            const isInCollection = col.toolSlugs.includes(toolSlug);
            return (
              <DropdownMenuItem
                key={col._id}
                onClick={(e) => {
                  e.preventDefault();
                  handleToggleTool(col);
                }}
                className="gap-2 cursor-pointer justify-between"
              >
                <span className="truncate">{col.name}</span>
                {loadingId === col._id ? (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                ) : isInCollection ? (
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                ) : null}
              </DropdownMenuItem>
            );
          })
        )}

        <DropdownMenuSeparator />
        <form onSubmit={handleCreateCollection} className="p-2 flex gap-2">
          <Input
            placeholder="New collection..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="h-8 text-sm"
            maxLength={100}
          />
          <Button
            type="submit"
            size="icon"
            variant="ghost"
            className="h-8 w-8 shrink-0"
            disabled={!newName.trim() || isCreating}
          >
            {isCreating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
          </Button>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
