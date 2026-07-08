import * as React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Blog } from '@/models';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';
import { BlogEditor } from '@/components/admin/BlogEditor';

export const metadata = {
  title: 'Edit Blog Post | ToolHive Admin',
};

export default async function BlogEditorPage({ params }: { params: Promise<{ id: string }> }) {
  await connectToDatabase();
  const resolvedParams = await params;

  let blog = null;
  if (resolvedParams.id !== 'new') {
    blog = await Blog.findById(resolvedParams.id).lean();
    if (!blog) {
      notFound();
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/blog">
              <Icon name="ArrowLeft" className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h2 className="text-2xl font-bold">{blog ? 'Edit Post' : 'Create Post'}</h2>
            <p className="text-muted-foreground">{blog?.title || 'Write a new article'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">Save Draft</Button>
          <Button>Publish</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card/50 backdrop-blur-sm border-none shadow-none">
            <CardContent className="pt-6">
              <Input
                id="title"
                defaultValue={blog?.title}
                placeholder="Post Title..."
                className="text-4xl font-bold border-none shadow-none focus-visible:ring-0 px-0 h-auto"
              />
              <BlogEditor initialContent={blog?.content} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Publishing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="slug">URL Slug</Label>
                <Input id="slug" defaultValue={blog?.slug} placeholder="e.g. how-to-use-ai" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  defaultValue={blog?.status || 'DRAFT'}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Featured Image</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed rounded-xl h-40 flex flex-col items-center justify-center text-muted-foreground cursor-pointer hover:bg-muted/50 transition-colors">
                <Icon name="ImagePlus" className="h-8 w-8 mb-2 opacity-50" />
                <p className="text-sm">Click to upload image</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
