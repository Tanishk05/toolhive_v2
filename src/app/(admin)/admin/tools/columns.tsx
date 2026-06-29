'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ITool } from '@/models/content';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';

export const toolColumns: ColumnDef<any>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-3">
          {row.original.logo ? (
            <img
              src={row.original.logo}
              alt={row.original.name}
              className="h-8 w-8 rounded object-cover"
            />
          ) : (
            <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary font-bold">
              {row.original.name.charAt(0)}
            </div>
          )}
          <div>
            <div className="font-medium">{row.original.name}</div>
            <div className="text-xs text-muted-foreground">{row.original.pricing}</div>
          </div>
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
    accessorKey: 'verificationStatus',
    header: 'Verification',
    cell: ({ row }) => {
      return (
        <div className="text-sm">
          {row.original.verificationStatus === 'VERIFIED' ? (
            <span className="flex items-center text-primary">
              <Icon name="BadgeCheck" className="h-4 w-4 mr-1" /> Verified
            </span>
          ) : (
            <span className="text-muted-foreground">Unverified</span>
          )}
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
      const tool = row.original;
      return (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/tools/${tool.slug}`} target="_blank">
              <Icon name="ExternalLink" className="h-4 w-4 text-muted-foreground" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/admin/tools/${tool._id}`}>
              <Icon name="Pencil" className="h-4 w-4 text-primary" />
            </Link>
          </Button>
        </div>
      );
    },
  },
];
