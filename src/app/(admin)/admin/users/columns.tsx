'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';

export const userColumns: ColumnDef<any>[] = [
  {
    accessorKey: 'name',
    header: 'User',
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-3">
          {row.original.image ? (
            <img
              src={row.original.image}
              alt={row.original.name}
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : (
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {row.original.name.charAt(0)}
            </div>
          )}
          <div>
            <div className="font-medium">{row.original.name}</div>
            <div className="text-xs text-muted-foreground">{row.original.email}</div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'role',
    header: 'Role',
    cell: ({ row }) => {
      const role = row.original.role;
      return (
        <div
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
            role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN'
              ? 'bg-primary/20 text-primary'
              : role === 'MODERATOR' || role === 'EDITOR'
                ? 'bg-secondary/20 text-secondary'
                : 'bg-muted text-muted-foreground'
          }`}
        >
          {role.replace('_', ' ')}
        </div>
      );
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const isDeleted = row.original.isDeleted;
      return (
        <div
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
            !isDeleted ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
          }`}
        >
          {!isDeleted ? 'Active' : 'Suspended'}
        </div>
      );
    },
  },
  {
    accessorKey: 'createdAt',
    header: 'Joined',
    cell: ({ row }) => {
      if (!row.original.createdAt) return <span className="text-muted-foreground">-</span>;
      return <div>{new Date(row.original.createdAt).toLocaleDateString()}</div>;
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      return (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon">
            <Icon name="Shield" className="h-4 w-4 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon">
            <Icon name="Ban" className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      );
    },
  },
];
