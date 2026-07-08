import React from 'react';
import Link from 'next/link';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Tool } from '@/models/content';
import { MarketplaceLayout } from '@/components/marketplace/MarketplaceLayout';
import { MarketplaceHero } from '@/components/marketplace/MarketplaceHero';
import { StickyDiscoveryBar } from '@/components/marketplace/StickyDiscoveryBar';
import { EntityCard } from '@/components/marketplace/EntityCard';
import { MarketplaceGrid, MarketplaceCarousel } from '@/components/marketplace/MarketplaceLayouts';
import { EmptyState } from '@/components/shared/EmptyState';
import { Layout, Filter, Tag, DollarSign, Database, Server } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'AI Tools Directory',
  description: 'Discover, compare, and organize the best AI tools for your workflow.',
};

export const revalidate = 60;

export default async function ToolsDirectoryPage() {
  await connectToDatabase();

  // Fetch real tools from the database
  const tools = await Tool.find({ status: 'PUBLISHED' })
    .sort({ popularityScore: -1 })
    .limit(20)
    .lean();
  const trendingTools = tools.slice(0, 8);
  const newTools = await Tool.find({ status: 'PUBLISHED' }).sort({ createdAt: -1 }).limit(6).lean();

  const filterGroups = [
    {
      id: 'category',
      label: 'Category',
      icon: 'LayoutGrid',
      options: [
        { label: 'Writing', value: 'writing' },
        { label: 'Video', value: 'video' },
        { label: 'Audio', value: 'audio' },
        { label: 'Design', value: 'design' },
      ],
    },
    {
      id: 'pricing',
      label: 'Pricing',
      icon: 'DollarSign',
      options: [
        { label: 'Free', value: 'FREE' },
        { label: 'Freemium', value: 'FREEMIUM' },
        { label: 'Paid', value: 'PAID' },
        { label: 'Open Source', value: 'OPEN_SOURCE' },
      ],
    },
  ];

  return (
    <MarketplaceLayout
      hero={
        <MarketplaceHero
          title={
            <>
              Discover <span className="text-blue-500">AI Tools</span>
            </>
          }
          description="The ultimate directory of production-ready artificial intelligence tools, SaaS platforms, and APIs to accelerate your workflows."
          accentColor="text-blue-500"
          accentBg="bg-blue-500"
          searchPlaceholder="Search over 10,000+ AI tools..."
          primaryCta={{ label: 'Submit Tool', href: '/dashboard/tools/new' }}
          featuredCategories={['Video Gen', 'LLMs', 'Audio', 'Coding']}
        />
      }
      discoveryBar={<StickyDiscoveryBar filters={filterGroups} accentColor="text-blue-500" />}
    >
      {tools.length === 0 ? (
        <EmptyState
          icon="Database"
          title="No tools published yet"
          description="The ecosystem is waiting for the first tools to be published."
          action={
            <Link
              href="/dashboard/tools/new"
              className="bg-primary text-primary-foreground px-6 py-2 rounded-xl font-bold hover:brightness-110 transition-all"
            >
              Submit a Tool
            </Link>
          }
        />
      ) : (
        <>
          <MarketplaceGrid
            title="Trending Tools"
            action={
              <Link
                href="/tools/explore"
                className="text-blue-500 hover:underline font-semibold text-sm"
              >
                View all trending
              </Link>
            }
          >
            {trendingTools.map((tool: any) => (
              <EntityCard
                key={tool._id.toString()}
                id={tool._id.toString()}
                name={tool.name}
                slug={tool.slug}
                basePath="/tools"
                description={tool.shortDescription || tool.description}
                logo={tool.logo}
                pricing={tool.pricing}
                capabilities={tool.features}
                isOpenSource={tool.pricing === 'OPEN_SOURCE'}
                isVerified={tool.verificationStatus === 'VERIFIED'}
                metrics={{
                  views: tool.popularityScore,
                  rating: tool.ratings?.average,
                  updatedAt: tool.updatedAt || new Date(),
                }}
                accentColor="text-blue-500"
              />
            ))}
          </MarketplaceGrid>

          {newTools.length > 0 && (
            <MarketplaceCarousel
              title="Recently Added"
              description="Discover the newest tools hitting the market."
            >
              {newTools.map((tool: any) => (
                <EntityCard
                  key={tool._id.toString()}
                  id={tool._id.toString()}
                  name={tool.name}
                  slug={tool.slug}
                  basePath="/tools"
                  description={tool.shortDescription || tool.description}
                  logo={tool.logo}
                  pricing={tool.pricing}
                  metrics={{
                    updatedAt: tool.updatedAt || new Date(),
                  }}
                  accentColor="text-blue-500"
                />
              ))}
            </MarketplaceCarousel>
          )}
        </>
      )}
    </MarketplaceLayout>
  );
}
