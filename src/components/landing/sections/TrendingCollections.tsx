import * as React from 'react';
import { CollectionService } from '@/services/collection.service';
import { GlassCard } from '@/components/shared/cards';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';

export async function TrendingCollections() {
  const collectionService = new CollectionService();
  const collections = await collectionService.getTrendingCollections(3);

  return (
    <section className="py-24 relative bg-card/30">
      <div className="container px-6 mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Trending Collections
            </h2>
            <p className="text-lg text-muted-foreground">
              Curated bundles of tools and workflows designed for specific roles and industries.
            </p>
          </div>
          <Link href="/collections">
            <Button variant="outline" className="hidden md:inline-flex">
              View All Collections
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {collections.map((collection: any) => (
            <GlassCard
              key={collection._id}
              className="p-6 flex flex-col h-full group hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-primary/10 text-primary rounded-xl">
                  <Icon name="Folder" size={24} />
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground bg-foreground/5 px-2 py-1 rounded-full">
                  <Icon name="ArrowUp" size={14} />
                  {collection.upvotes}
                </div>
              </div>
              <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                {collection.title}
              </h3>
              <p className="text-muted-foreground mb-6 flex-grow">{collection.description}</p>

              <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
                <span className="text-sm font-medium">{collection.toolIds?.length || 0} Tools</span>
                <span className="text-sm text-muted-foreground">
                  by {collection.userId?.name || 'ToolHive'}
                </span>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
