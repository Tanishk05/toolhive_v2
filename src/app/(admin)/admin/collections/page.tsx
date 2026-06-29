import * as React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Collection } from '@/models';
import { DataTable } from '@/components/admin/DataTable';
import { collectionColumns } from './columns';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';

export const metadata = {
  title: 'Collections Management | ToolHive Admin',
};

async function getCollections() {
  await connectToDatabase();
  const collections = await Collection.find({ isDeleted: false })
    .select('name slug cover visibility isFeatured likeCount tools workflows')
    .sort({ createdAt: -1 })
    .lean();

  return collections.map((c) => ({
    ...c,
    _id: c._id.toString(),
    toolCount: c.tools?.length ?? 0,
    workflowCount: c.workflows?.length ?? 0,
  }));
}

export default async function CollectionsCMSPage() {
  const collections = await getCollections();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Collections CMS</h2>
          <p className="text-muted-foreground">Manage curated tool stacks and collections.</p>
        </div>
        <Button asChild>
          <Link href="/admin/collections/new">
            <Icon name="Plus" className="mr-2 h-4 w-4" /> New Collection
          </Link>
        </Button>
      </div>

      <DataTable
        columns={collectionColumns}
        data={collections}
        searchKey="name"
        searchPlaceholder="Search collections by name..."
      />
    </div>
  );
}
