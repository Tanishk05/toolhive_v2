import * as React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Workflow } from '@/models';
import { DataTable } from '@/components/admin/DataTable';
import { workflowColumns } from './columns';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';

export const metadata = {
  title: 'Workflows Management | ToolHive Admin',
};

async function getWorkflows() {
  await connectToDatabase();
  const workflows = await Workflow.find({ isDeleted: false })
    .select('title slug difficulty status bookmarkCount')
    .sort({ createdAt: -1 })
    .lean();

  return workflows.map((w) => ({
    ...w,
    _id: w._id.toString(),
  }));
}

export default async function WorkflowsCMSPage() {
  const workflows = await getWorkflows();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Workflows CMS</h2>
          <p className="text-muted-foreground">Manage step-by-step automation guides.</p>
        </div>
        <Button asChild>
          <Link href="/admin/workflows/new">
            <Icon name="Plus" className="mr-2 h-4 w-4" /> Add Workflow
          </Link>
        </Button>
      </div>

      <DataTable
        columns={workflowColumns}
        data={workflows}
        searchKey="title"
        searchPlaceholder="Search workflows by title..."
      />
    </div>
  );
}
