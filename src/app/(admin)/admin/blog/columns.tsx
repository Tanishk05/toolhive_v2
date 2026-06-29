'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';

export const blogColumns: ColumnDef<any>[] = [
  {
    accessorKey: 'title',
    header: 'Title',
    cell: ({ row }) => {
      return <div className="font-medium">{row.original.title}</div>;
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
    accessorKey: 'readingTime',
    header: 'Reading Time',
    cell: ({ row }) => {
      return <div>{row.original.readingTime} min</div>;
    },
  },
  {
    accessorKey: 'publishedAt',
    header: 'Published At',
    cell: ({ row }) => {
      if (!row.original.publishedAt) return <span className="text-muted-foreground">-</span>;
      return <div>{new Date(row.original.publishedAt).toLocaleDateString()}</div>;
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const blog = row.original;
      return (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/blog/${blog.slug}`} target="_blank">
              <Icon name="ExternalLink" className="h-4 w-4 text-muted-foreground" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/admin/blog/${blog._id}`}>
              <Icon name="Pencil" className="h-4 w-4 text-primary" />
            </Link>
          </Button>
        </div>
      );
    },
  },
];
