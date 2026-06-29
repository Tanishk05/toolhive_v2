'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';

export const collectionColumns: ColumnDef<any>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-3">
          {row.original.cover ? (
            <img
              src={row.original.cover}
              alt={row.original.name}
              className="h-8 w-8 rounded object-cover"
            />
          ) : (
            <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary font-bold">
              <Icon name="Layers" className="h-4 w-4" />
            </div>
          )}
          <div>
            <div className="font-medium">{row.original.name}</div>
            <div className="text-xs text-muted-foreground">
              {row.original.toolCount} tools · {row.original.workflowCount} workflows
            </div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'visibility',
    header: 'Visibility',
    cell: ({ row }) => {
      const visibility = row.original.visibility;
      return (
        <div
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
            visibility === 'PUBLIC'
              ? 'bg-success/10 text-success'
              : visibility === 'TEAM'
                ? 'bg-primary/10 text-primary'
                : 'bg-muted text-muted-foreground'
          }`}
        >
          {visibility}
        </div>
      );
    },
  },
  {
    accessorKey: 'isFeatured',
    header: 'Featured',
    cell: ({ row }) => {
      return row.original.isFeatured ? (
        <span className="flex items-center text-primary">
          <Icon name="Star" className="h-4 w-4 fill-primary" />
        </span>
      ) : (
        <span className="text-muted-foreground">—</span>
      );
    },
  },
  {
    accessorKey: 'likeCount',
    header: 'Likes',
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const collection = row.original;
      return (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/collections/${collection.slug}`} target="_blank">
              <Icon name="ExternalLink" className="h-4 w-4 text-muted-foreground" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon">
            <Icon name="Pencil" className="h-4 w-4 text-primary" />
          </Button>
        </div>
      );
    },
  },
];
