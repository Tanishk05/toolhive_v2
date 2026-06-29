import * as React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Tool } from '@/models';
import { DataTable } from '@/components/admin/DataTable';
import { toolColumns } from './columns';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';

export const metadata = {
  title: 'Tools Management | ToolHive Admin',
};

async function getTools() {
  await connectToDatabase();
  const tools = await Tool.find({ isDeleted: false })
    .select('name slug logo pricing status verificationStatus bookmarkCount')
    .sort({ createdAt: -1 })
    .lean();

  // Convert ObjectIds to strings for serialization
  return tools.map((t) => ({
    ...t,
    _id: t._id.toString(),
  }));
}

export default async function ToolsCMSPage() {
  const tools = await getTools();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Tools CMS</h2>
          <p className="text-muted-foreground">Manage all AI tools listed on the platform.</p>
        </div>
        <Button asChild>
          <Link href="/admin/tools/new">
            <Icon name="Plus" className="mr-2 h-4 w-4" /> Add Tool
          </Link>
        </Button>
      </div>

      <DataTable
        columns={toolColumns}
        data={tools}
        searchKey="name"
        searchPlaceholder="Search tools by name..."
      />
    </div>
  );
}
