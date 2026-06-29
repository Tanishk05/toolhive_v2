import * as React from 'react';
import { notFound } from 'next/navigation';
import { CollectionService } from '@/services/collection.service';
import { InteractionService } from '@/services/interaction.service';
import { BookmarkButton } from '@/components/shared/BookmarkButton';
import { GlassCard } from '@/components/shared/cards';
import { WorkflowCard } from '@/components/shared/WorkflowCard';
import { ActivityTracker } from '@/components/shared/ActivityTracker';
import { Layers, Heart, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { auth } from '@/auth';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const collectionService = new CollectionService();
  try {
    const collection = await collectionService.getCollectionBySlug(params.slug);
    return {
      title: `${collection.name} - Curated AI Stack`,
      description: collection.description,
      openGraph: {
        title: `${collection.name} - Curated AI Stack`,
        description: collection.description,
        images: ['/og-image.png'],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${collection.name} - Curated AI Stack`,
        description: collection.description,
        images: ['/og-image.png'],
      },
    };
  } catch {
    return { title: 'Collection Not Found' };
  }
}

export default async function CollectionDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const collectionService = new CollectionService();
  const interactionService = new InteractionService();
  const session = await auth();

  let collection;
  try {
    collection = await collectionService.getCollectionBySlug(params.slug);
  } catch (e) {
    notFound();
  }

  const isBookmarked = session?.user?.id
    ? await interactionService.checkBookmark(session.user.id, collection._id.toString())
    : false;

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      {session?.user && (
        <ActivityTracker
          targetId={collection._id.toString()}
          targetType="Collection"
          action="VIEW"
        />
      )}
      {/* Hero Banner Area */}
      <div className="relative rounded-3xl overflow-hidden bg-accent/20 border border-border/50 mb-16 px-6 py-16 md:p-20 text-center flex flex-col items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-purple-500/10 opacity-50" />
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center justify-center gap-2 mb-6 text-primary">
            <Layers className="h-6 w-6" />
            <span className="font-semibold uppercase tracking-wider text-sm">Curated Stack</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">{collection.name}</h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            {collection.description}
          </p>

          <div className="flex items-center justify-center gap-4">
            <BookmarkButton
              targetId={collection._id.toString()}
              targetType="Collection"
              initialBookmarked={isBookmarked}
              className="bg-background shadow-sm border border-border h-12 w-12 rounded-full"
            />
            <Button variant="outline" className="rounded-full h-12 px-6">
              <Share2 className="h-4 w-4 mr-2" /> Share Collection
            </Button>
            <div className="flex items-center gap-2 bg-background shadow-sm border border-border h-12 px-4 rounded-full text-sm font-medium">
              <Heart className="h-4 w-4 text-pink-500 fill-pink-500/20" />{' '}
              {collection.likeCount || 0} Likes
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-16">
          {/* Tools Section */}
          {collection.tools?.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold">Included Tools</h2>
                <span className="text-muted-foreground">{collection.tools.length} items</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {collection.tools.map((tool: any) => (
                  <Link key={tool._id} href={`/tools/${tool.slug}`} className="block h-full">
                    <GlassCard className="h-full flex flex-col transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10">
                      <div className="flex items-center gap-4 mb-4">
                        {tool.logo ? (
                          <img
                            src={tool.logo}
                            alt={tool.name}
                            className="w-12 h-12 rounded-xl object-cover bg-background"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
                            {tool.name.charAt(0)}
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-lg">{tool.name}</h3>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                            <span className="px-2 py-0.5 rounded bg-accent">{tool.pricing}</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {tool.shortDescription}
                      </p>
                    </GlassCard>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Workflows Section */}
          {collection.workflows?.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-8 border-t border-border/50 pt-16">
                <h2 className="text-3xl font-bold">Included Workflows</h2>
                <span className="text-muted-foreground">{collection.workflows.length} items</span>
              </div>
              <div className="grid grid-cols-1 gap-6">
                {collection.workflows.map((workflow: any) => (
                  <WorkflowCard key={workflow._id} workflow={workflow} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-8">
          <div className="rounded-2xl border border-border bg-card p-6 sticky top-24">
            <h3 className="font-semibold text-lg mb-6">Curated By</h3>
            <div className="flex items-center gap-4 mb-6">
              {collection.ownerId?.image ? (
                <img
                  src={collection.ownerId.image}
                  alt={collection.ownerId.name}
                  className="h-14 w-14 rounded-full border-2 border-primary/20"
                />
              ) : (
                <div className="h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xl">
                  {collection.ownerId?.name?.[0] || 'A'}
                </div>
              )}
              <div>
                <p className="font-bold text-lg">
                  {collection.ownerId?.name || 'Community Member'}
                </p>
                <p className="text-sm text-muted-foreground">Creator</p>
              </div>
            </div>

            <div className="space-y-4 pt-6 border-t border-border/50 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Value</span>
                <span className="font-medium">Varies</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Visibility</span>
                <span className="font-medium capitalize">
                  {collection.visibility.toLowerCase()}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
