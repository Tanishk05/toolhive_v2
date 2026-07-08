import * as React from 'react';
import { CollectionService } from '@/services/collection.service';
import { CollectionCard } from '@/components/shared/CollectionCard';
import { Layers } from 'lucide-react';
import { MarketplaceLayout } from '@/components/marketplace/MarketplaceLayout';
import { MarketplaceHero } from '@/components/marketplace/MarketplaceHero';

export const metadata = {
  title: 'AI Tool Collections',
  description: 'Curated stacks of AI tools for different industries and use cases.',
};

export default async function CollectionsDirectoryPage() {
  const collectionService = new CollectionService();
  const collections = await collectionService.getCollections(
    {},
    { populate: { path: 'ownerId', select: 'name image' } }
  );

  return (
    <MarketplaceLayout
      hero={
        <MarketplaceHero
          title={
            <>
              Curated <span className="text-primary">Collections</span>
            </>
          }
          description="Discover hand-picked stacks of AI tools curated by experts, founders, and the community."
          accentColor="text-primary"
          accentBg="bg-primary"
          showSearch={false}
          primaryCta={{ label: 'Create Collection', href: '/dashboard/collections/new' }}
        />
      }
    >
      <div className="max-w-6xl mx-auto">
        {collections.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {collections.map((collection: any) => (
              <CollectionCard key={collection._id.toString()} collection={collection} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center border rounded-xl border-dashed">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <Layers className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No collections found</h3>
            <p className="text-muted-foreground max-w-md">
              Collections are currently being curated by the community.
            </p>
          </div>
        )}
      </div>
    </MarketplaceLayout>
  );
}
