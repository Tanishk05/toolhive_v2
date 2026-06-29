import * as React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { User } from '@/models';
import { DataTable } from '@/components/admin/DataTable';
import { userColumns } from './columns';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';

export const metadata = {
  title: 'User Management | ToolHive Admin',
};

async function getUsers() {
  await connectToDatabase();
  const users = await User.find({})
    .select('name email image role isDeleted createdAt')
    .sort({ createdAt: -1 })
    .lean();

  return users.map((u) => ({
    ...u,
    _id: u._id.toString(),
  }));
}

export default async function UsersPage() {
  const users = await getUsers();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">User Management</h2>
          <p className="text-muted-foreground">Manage accounts, roles, and access controls.</p>
        </div>
        <Button variant="outline">
          <Icon name="Download" className="mr-2 h-4 w-4" /> Export CSV
        </Button>
      </div>

      <DataTable
        columns={userColumns}
        data={users}
        searchKey="name"
        searchPlaceholder="Search users by name..."
      />
    </div>
  );
}
