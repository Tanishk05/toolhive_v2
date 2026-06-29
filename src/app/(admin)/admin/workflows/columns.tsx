'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';

export const workflowColumns: ColumnDef<any>[] = [
  {
    accessorKey: 'title',
    header: 'Title',
    cell: ({ row }) => {
      return <div className="font-medium">{row.original.title}</div>;
    },
  },
  {
    accessorKey: 'difficulty',
    header: 'Difficulty',
    cell: ({ row }) => {
      return (
        <div className="text-sm text-muted-foreground capitalize">
          {row.original.difficulty.toLowerCase()}
        </div>
      );
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <div
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
            status === 'PUBLISHED'
              ? 'bg-success/10 text-success'
              : status === 'DRAFT'
                ? 'bg-warning/10 text-warning'
                : 'bg-destructive/10 text-destructive'
          }`}
        >
          {status}
        </div>
      );
    },
  },
  {
    accessorKey: 'bookmarkCount',
    header: 'Saves',
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const workflow = row.original;
      return (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/workflows/${workflow.slug}`} target="_blank">
              <Icon name="ExternalLink" className="h-4 w-4 text-muted-foreground" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/admin/workflows/${workflow._id}`}>
              <Icon name="Pencil" className="h-4 w-4 text-primary" />
            </Link>
          </Button>
        </div>
      );
    },
  },
];
