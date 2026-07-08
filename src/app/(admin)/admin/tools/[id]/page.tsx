import * as React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Tool, Category } from '@/models';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';

export const metadata = {
  title: 'Edit Tool | ToolHive Admin',
};

export default async function ToolEditorPage({ params }: { params: Promise<{ id: string }> }) {
  await connectToDatabase();
  const resolvedParams = await params;

  let tool = null;
  if (resolvedParams.id !== 'new') {
    tool = await Tool.findById(resolvedParams.id).lean();
    if (!tool) {
      notFound();
    }
  }

  // Placeholder form, full form would use React Hook Form + Zod
  return (
    <div className="max-w-4xl space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/tools">
              <Icon name="ArrowLeft" className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h2 className="text-2xl font-bold">{tool ? 'Edit Tool' : 'Create Tool'}</h2>
            <p className="text-muted-foreground">
              {tool?.name || 'Add a new tool to the platform'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">Save Draft</Button>
          <Button>Publish</Button>
        </div>
      </div>

      <div className="grid gap-6">
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Tool Name</Label>
              <Input id="name" defaultValue={tool?.name} placeholder="e.g. ChatGPT" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug (URL)</Label>
              <Input id="slug" defaultValue={tool?.slug} placeholder="e.g. chatgpt" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shortDescription">Short Description</Label>
              <Input
                id="shortDescription"
                defaultValue={tool?.shortDescription}
                placeholder="A brief one-liner..."
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Detailed Description</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center text-muted-foreground">
              <Icon name="FileText" className="h-8 w-8 mb-2 opacity-50" />
              <p>Rich Text Editor Component Here</p>
              <p className="text-xs mt-1">Pending BlockNote/Novel Integration in Step 5</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Metadata & SEO</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pricing">Pricing Model</Label>
                <Input id="pricing" defaultValue={tool?.pricing} placeholder="e.g. FREEMIUM" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website URL</Label>
                <Input id="website" defaultValue={tool?.website} placeholder="https://..." />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
