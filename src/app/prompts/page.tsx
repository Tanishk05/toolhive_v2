import React from 'react';
import Link from 'next/link';
import { connectToDatabase } from '@/lib/db/mongoose';
import { PromptWorkspace } from '@/models/PromptWorkspace';
import { MarketplaceLayout } from '@/components/marketplace/MarketplaceLayout';
import { MarketplaceHero } from '@/components/marketplace/MarketplaceHero';
import { StickyDiscoveryBar } from '@/components/marketplace/StickyDiscoveryBar';
import { EntityCard } from '@/components/marketplace/EntityCard';
import { MarketplaceGrid, MarketplaceCarousel } from '@/components/marketplace/MarketplaceLayouts';
import { EmptyState } from '@/components/shared/EmptyState';
import { Layout, Tag, Database, Server } from 'lucide-react';

export const metadata = {
  title: 'The Prompt Library | ToolHive',
  description:
    'The largest collection of highly optimized, version-controlled prompts for top AI models.',
};

export const revalidate = 60;

export default async function PromptsMarketplacePage() {
  await connectToDatabase();

  const entities = await PromptWorkspace.find({ status: { $in: ['PUBLISHED', 'BETA'] } })
    .sort({ views: -1 })
    .limit(20)
    .lean();
  const trending = entities.slice(0, 8);
  const newEntities = await PromptWorkspace.find({ status: { $in: ['PUBLISHED', 'BETA'] } })
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  const filterGroups = [
    {
      id: 'category',
      label: 'Category',
      icon: 'LayoutGrid',
      options: [
        { label: 'Popular', value: 'popular' },
        { label: 'Newest', value: 'newest' },
      ],
    },
  ];

  return (
    <MarketplaceLayout
      hero={
        <MarketplaceHero
          title={
            <>
              The <span className="text-emerald-500">Prompt</span> Library
            </>
          }
          description="The largest collection of highly optimized, version-controlled prompts for top AI models."
          accentColor="text-emerald-500"
          accentBg="bg-emerald-500"
          searchPlaceholder="Search for coding, writing, or analysis prompts..."
          primaryCta={{ label: 'Share Prompt', href: '/dashboard/prompts/new' }}
          featuredCategories={['System Prompts', 'Few-Shot', 'Chain-of-Thought']}
        />
      }
      discoveryBar={<StickyDiscoveryBar filters={filterGroups} accentColor="text-emerald-500" />}
    >
      {entities.length === 0 ? (
        <EmptyState
          icon="Server"
          title="No prompts found"
          description="Be the first to share a highly optimized prompt!"
          action={
            <Link
              href="/dashboard/prompts/new"
              className="bg-primary text-primary-foreground px-6 py-2 rounded-xl font-bold hover:brightness-110 transition-all"
            >
              Share Prompt
            </Link>
          }
        />
      ) : (
        <>
          <MarketplaceGrid
            title="Trending"
            action={
              <Link
                href="/prompts/explore"
                className="text-emerald-500 hover:underline font-semibold text-sm"
              >
                View all trending
              </Link>
            }
          >
            {trending.map((item: any) => (
              <EntityCard
                key={item._id.toString()}
                id={item._id.toString()}
                name={item.name || item.title}
                slug={item.slug}
                basePath="/prompts"
                description={item.description || item.shortDescription || ''}
                logo={item.icon || item.logo}
                pricing={item.pricing}
                metrics={{
                  views: item.views || item.popularityScore,
                  rating: item.rating || item.ratings?.average,
                  updatedAt: item.updatedAt || new Date(),
                }}
                accentColor="text-emerald-500"
              />
            ))}
          </MarketplaceGrid>

          {newEntities.length > 0 && (
            <MarketplaceCarousel title="Recently Added" description="Discover the newest entries.">
              {newEntities.map((item: any) => (
                <EntityCard
                  key={item._id.toString()}
                  id={item._id.toString()}
                  name={item.name || item.title}
                  slug={item.slug}
                  basePath="/prompts"
                  description={item.description || item.shortDescription || ''}
                  logo={item.icon || item.logo}
                  pricing={item.pricing}
                  metrics={{
                    updatedAt: item.updatedAt || new Date(),
                  }}
                  accentColor="text-emerald-500"
                />
              ))}
            </MarketplaceCarousel>
          )}
        </>
      )}
    </MarketplaceLayout>
  );
}
