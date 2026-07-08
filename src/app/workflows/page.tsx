import React from 'react';
import Link from 'next/link';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Workflow } from '@/models/content';
import { MarketplaceLayout } from '@/components/marketplace/MarketplaceLayout';
import { MarketplaceHero } from '@/components/marketplace/MarketplaceHero';
import { StickyDiscoveryBar } from '@/components/marketplace/StickyDiscoveryBar';
import { EntityCard } from '@/components/marketplace/EntityCard';
import { MarketplaceGrid, MarketplaceCarousel } from '@/components/marketplace/MarketplaceLayouts';
import { EmptyState } from '@/components/shared/EmptyState';
import { Layout, Tag, Database, Server } from 'lucide-react';

export const metadata = {
  title: 'AI Workflows | ToolHive',
  description:
    'Automate your business with pre-built AI pipelines, integrating agents, models, and tools.',
};

export const revalidate = 60;

export default async function WorkflowsMarketplacePage() {
  await connectToDatabase();

  const entities = await (Workflow as any)
    .find({ status: { $in: ['PUBLISHED', 'BETA'] } })
    .sort({ views: -1 })
    .limit(20)
    .lean();
  const trending = entities.slice(0, 8);
  const newEntities = await (Workflow as any)
    .find({ status: { $in: ['PUBLISHED', 'BETA'] } })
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
              AI <span className="text-cyan-500">Workflows</span>
            </>
          }
          description="Automate your business with pre-built AI pipelines, integrating agents, models, and tools."
          accentColor="text-cyan-500"
          accentBg="bg-cyan-500"
          searchPlaceholder="Search for marketing pipelines, dev workflows..."
          primaryCta={{ label: 'Create Workflow', href: '/dashboard/workflows/new' }}
          featuredCategories={['Marketing', 'DevOps', 'Sales', 'Support']}
        />
      }
      discoveryBar={<StickyDiscoveryBar filters={filterGroups} accentColor="text-cyan-500" />}
    >
      {entities.length === 0 ? (
        <EmptyState
          icon="Server"
          title="No workflows found"
          description="Our community is building the first AI workflows. Check back soon!"
          action={
            <Link
              href="/dashboard/workflows/new"
              className="bg-primary text-primary-foreground px-6 py-2 rounded-xl font-bold hover:brightness-110 transition-all"
            >
              Create Workflow
            </Link>
          }
        />
      ) : (
        <>
          <MarketplaceGrid
            title="Trending"
            action={
              <Link
                href="/workflows/explore"
                className="text-cyan-500 hover:underline font-semibold text-sm"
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
                basePath="/workflows"
                description={item.description || item.shortDescription || ''}
                logo={item.icon || item.logo}
                pricing={item.pricing}
                metrics={{
                  views: item.views || item.popularityScore,
                  rating: item.rating || item.ratings?.average,
                  updatedAt: item.updatedAt || new Date(),
                }}
                accentColor="text-cyan-500"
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
                  basePath="/workflows"
                  description={item.description || item.shortDescription || ''}
                  logo={item.icon || item.logo}
                  pricing={item.pricing}
                  metrics={{
                    updatedAt: item.updatedAt || new Date(),
                  }}
                  accentColor="text-cyan-500"
                />
              ))}
            </MarketplaceCarousel>
          )}
        </>
      )}
    </MarketplaceLayout>
  );
}
