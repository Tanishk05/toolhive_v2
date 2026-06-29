import * as React from 'react';
import { auth } from '@/auth';
import { CollectionService } from '@/services/collection.service';
import { CollectionCard } from '@/components/shared/CollectionCard';
import { Plus, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const metadata = {
  title: 'My Collections - ToolHive',
};

export default async function CollectionsDashboardPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const collectionService = new CollectionService();
  const collections = await collectionService.getUserCollections(session.user.id);

  return (
    <div className="p-4 md:p-8 lg:p-12 max-w-6xl mx-auto space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
            <Layers className="h-8 w-8 text-primary" /> My Collections
          </h1>
          <p className="text-muted-foreground">
            Organize and share your favorite AI tools and workflows.
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" /> Create Collection
        </Button>
      </div>

      {collections.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((collection: any) => (
            <CollectionCard key={collection._id.toString()} collection={collection} />
          ))}
        </div>
      ) : (
        <section className="flex flex-col items-center justify-center py-32 text-center border rounded-3xl border-dashed bg-accent/5">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <Layers className="h-10 w-10 text-primary" />
          </div>
          <h3 className="text-2xl font-semibold mb-2">No collections yet</h3>
          <p className="text-muted-foreground max-w-md mb-8">
            Create your first collection to start organizing tools for your specific use cases,
            projects, or teams.
          </p>
          <Button size="lg">Create First Collection</Button>
        </section>
      )}
    </div>
  );
}
