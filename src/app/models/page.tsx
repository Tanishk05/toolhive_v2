import React from 'react';
import Link from 'next/link';
import { connectToDatabase } from '@/lib/db/mongoose';
import { ModelWorkspace } from '@/models/ModelWorkspace';
import { MarketplaceLayout } from '@/components/marketplace/MarketplaceLayout';
import { MarketplaceHero } from '@/components/marketplace/MarketplaceHero';
import { StickyDiscoveryBar } from '@/components/marketplace/StickyDiscoveryBar';
import { EntityCard } from '@/components/marketplace/EntityCard';
import { MarketplaceGrid, MarketplaceCarousel } from '@/components/marketplace/MarketplaceLayouts';
import { EmptyState } from '@/components/shared/EmptyState';
import { Layout, Tag, Database, Server } from 'lucide-react';

export const metadata = {
  title: 'AI Models Hub | ToolHive',
  description:
    'Discover, compare, and integrate the latest open-source and proprietary foundation models.',
};

export const revalidate = 60;

export default async function ModelsMarketplacePage() {
  await connectToDatabase();

  const entities = await ModelWorkspace.find({ status: { $in: ['PUBLISHED', 'BETA'] } })
    .sort({ views: -1 })
    .limit(20)
    .lean();
  const trending = entities.slice(0, 8);
  const newEntities = await ModelWorkspace.find({ status: { $in: ['PUBLISHED', 'BETA'] } })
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
              AI <span className="text-indigo-500">Models</span> Hub
            </>
          }
          description="Discover, compare, and integrate the latest open-source and proprietary foundation models."
          accentColor="text-indigo-500"
          accentBg="bg-indigo-500"
          searchPlaceholder="Search models by parameter size, capability..."
          primaryCta={{ label: 'Submit Model', href: '/dashboard/models/new' }}
          featuredCategories={['LLMs', 'Vision', 'Audio', 'Embedding']}
        />
      }
      discoveryBar={<StickyDiscoveryBar filters={filterGroups} accentColor="text-indigo-500" />}
    >
      {entities.length === 0 ? (
        <EmptyState
          icon="Server"
          title="No models found"
          description="The models are currently training. Check back soon!"
          action={
            <Link
              href="/dashboard/models/new"
              className="bg-primary text-primary-foreground px-6 py-2 rounded-xl font-bold hover:brightness-110 transition-all"
            >
              Submit Model
            </Link>
          }
        />
      ) : (
        <>
          <MarketplaceGrid
            title="Trending"
            action={
              <Link
                href="/models/explore"
                className="text-indigo-500 hover:underline font-semibold text-sm"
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
                basePath="/models"
                description={item.description || item.shortDescription || ''}
                logo={item.icon || item.logo}
                pricing={item.pricing}
                metrics={{
                  views: item.views || item.popularityScore,
                  rating: item.rating || item.ratings?.average,
                  updatedAt: item.updatedAt || new Date(),
                }}
                accentColor="text-indigo-500"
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
                  basePath="/models"
                  description={item.description || item.shortDescription || ''}
                  logo={item.icon || item.logo}
                  pricing={item.pricing}
                  metrics={{
                    updatedAt: item.updatedAt || new Date(),
                  }}
                  accentColor="text-indigo-500"
                />
              ))}
            </MarketplaceCarousel>
          )}
        </>
      )}
    </MarketplaceLayout>
  );
}
