import * as React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Blog } from '@/models';
import { DataTable } from '@/components/admin/DataTable';
import { blogColumns } from './columns';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';

export const metadata = {
  title: 'Blog CMS | ToolHive Admin',
};

async function getBlogs() {
  await connectToDatabase();
  const blogs = await Blog.find({ isDeleted: false })
    .select('title slug status readingTime publishedAt')
    .sort({ createdAt: -1 })
    .lean();

  return blogs.map((b) => ({
    ...b,
    _id: b._id.toString(),
  }));
}

export default async function BlogCMSPage() {
  const blogs = await getBlogs();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Blog CMS</h2>
          <p className="text-muted-foreground">Manage articles, updates, and tutorials.</p>
        </div>
        <Button asChild>
          <Link href="/admin/blog/new">
            <Icon name="Plus" className="mr-2 h-4 w-4" /> Compose Post
          </Link>
        </Button>
      </div>

      <DataTable
        columns={blogColumns}
        data={blogs}
        searchKey="title"
        searchPlaceholder="Search posts by title..."
      />
    </div>
  );
}
