import React from 'react';
import Link from 'next/link';
import { connectToDatabase } from '@/lib/db/mongoose';
import { MCPWorkspace } from '@/models/MCPWorkspace';
import { MarketplaceLayout } from '@/components/marketplace/MarketplaceLayout';
import { MarketplaceHero } from '@/components/marketplace/MarketplaceHero';
import { StickyDiscoveryBar } from '@/components/marketplace/StickyDiscoveryBar';
import { EntityCard } from '@/components/marketplace/EntityCard';
import { MarketplaceGrid, MarketplaceCarousel } from '@/components/marketplace/MarketplaceLayouts';
import { EmptyState } from '@/components/shared/EmptyState';
import { Layout, Tag, Database, Server } from 'lucide-react';

export const metadata = {
  title: 'The MCP Registry | ToolHive',
  description:
    'The canonical ecosystem for Model Context Protocol servers. Securely connect your agents and LLMs to any database, API, or filesystem.',
};

export const revalidate = 60;

export default async function McpMarketplacePage() {
  await connectToDatabase();

  const entities = await MCPWorkspace.find({ status: { $in: ['PUBLISHED', 'BETA'] } })
    .sort({ views: -1 })
    .limit(20)
    .lean();
  const trending = entities.slice(0, 8);
  const newEntities = await MCPWorkspace.find({ status: { $in: ['PUBLISHED', 'BETA'] } })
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
              The <span className="text-amber-500">MCP</span> Registry
            </>
          }
          description="The canonical ecosystem for Model Context Protocol servers. Securely connect your agents and LLMs to any database, API, or filesystem."
          accentColor="text-amber-500"
          accentBg="bg-amber-500"
          searchPlaceholder="Search MCP servers by capability..."
          primaryCta={{ label: 'Publish Server', href: '/dashboard/mcp/new' }}
          featuredCategories={['Databases', 'Cloud', 'Developer Tools', 'Productivity']}
        />
      }
      discoveryBar={<StickyDiscoveryBar filters={filterGroups} accentColor="text-amber-500" />}
    >
      {entities.length === 0 ? (
        <EmptyState
          icon="Server"
          title="No MCP servers found"
          description="Our MCP registry is currently being seeded. Check back soon!"
          action={
            <Link
              href="/dashboard/mcp/new"
              className="bg-primary text-primary-foreground px-6 py-2 rounded-xl font-bold hover:brightness-110 transition-all"
            >
              Publish Server
            </Link>
          }
        />
      ) : (
        <>
          <MarketplaceGrid
            title="Trending"
            action={
              <Link
                href="/mcp/explore"
                className="text-amber-500 hover:underline font-semibold text-sm"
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
                basePath="/mcp"
                description={item.description || item.shortDescription || ''}
                logo={item.icon || item.logo}
                pricing={item.pricing}
                metrics={{
                  views: item.views || item.popularityScore,
                  rating: item.rating || item.ratings?.average,
                  updatedAt: item.updatedAt || new Date(),
                }}
                accentColor="text-amber-500"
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
                  basePath="/mcp"
                  description={item.description || item.shortDescription || ''}
                  logo={item.icon || item.logo}
                  pricing={item.pricing}
                  metrics={{
                    updatedAt: item.updatedAt || new Date(),
                  }}
                  accentColor="text-amber-500"
                />
              ))}
            </MarketplaceCarousel>
          )}
        </>
      )}
    </MarketplaceLayout>
  );
}
