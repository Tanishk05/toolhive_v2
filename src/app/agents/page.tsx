import React from 'react';
import Link from 'next/link';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Agent } from '@/models/Agent';
import { MarketplaceLayout } from '@/components/marketplace/MarketplaceLayout';
import { MarketplaceHero } from '@/components/marketplace/MarketplaceHero';
import { StickyDiscoveryBar } from '@/components/marketplace/StickyDiscoveryBar';
import { EntityCard } from '@/components/marketplace/EntityCard';
import { FrameworkExplorer } from '@/components/marketplace/FrameworkExplorer';
import { MarketplaceGrid, MarketplaceCarousel } from '@/components/marketplace/MarketplaceLayouts';
import { EmptyState } from '@/components/shared/EmptyState';
import { Layout, ShieldCheck, Tag, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'AI Agent Marketplace',
  description: 'Discover, compare, and install autonomous AI agents.',
};

export const revalidate = 60;

export default async function AgentsMarketplacePage() {
  await connectToDatabase();

  const agents = await Agent.find({ status: { $in: ['PUBLISHED', 'BETA'] } })
    .sort({ views: -1 })
    .limit(20)
    .lean();
  const trendingAgents = agents.slice(0, 8);
  const newAgents = await Agent.find({ status: { $in: ['PUBLISHED', 'BETA'] } })
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  const filterGroups = [
    {
      id: 'framework',
      label: 'Framework',
      icon: 'LayoutGrid',
      options: [
        { label: 'CrewAI', value: 'crewai' },
        { label: 'LangGraph', value: 'langgraph' },
        { label: 'AutoGen', value: 'autogen' },
        { label: 'Custom', value: 'custom' },
      ],
    },
    {
      id: 'capabilities',
      label: 'Capabilities',
      icon: 'Bot',
      options: [
        { label: 'Code Generation', value: 'coding' },
        { label: 'Research', value: 'research' },
        { label: 'Data Analysis', value: 'data' },
      ],
    },
  ];

  const frameworks = [
    {
      name: 'CrewAI',
      slug: 'crewai',
      description: 'Multi-agent framework for complex tasks.',
      entityCount: 420,
      trending: true,
    },
    {
      name: 'LangGraph',
      slug: 'langgraph',
      description: 'Stateful, robust agentic workflows.',
      entityCount: 315,
    },
    {
      name: 'AutoGen',
      slug: 'autogen',
      description: 'Conversational agent framework by Microsoft.',
      entityCount: 280,
    },
    {
      name: 'n8n',
      slug: 'n8n',
      description: 'Workflow automation with AI integrations.',
      entityCount: 150,
    },
  ];

  return (
    <MarketplaceLayout
      hero={
        <MarketplaceHero
          title={
            <>
              The <span className="text-purple-500">Agent</span> Marketplace
            </>
          }
          description="Discover, compare, and install autonomous AI agents. The world's largest directory for CrewAI, AutoGen, and LangGraph."
          accentColor="text-purple-500"
          accentBg="bg-purple-500"
          searchPlaceholder="Search agents by framework, capability..."
          primaryCta={{ label: 'Deploy Agent', href: '/dashboard/agents/new' }}
          featuredCategories={['Coding', 'Sales', 'Research', 'DevOps']}
        />
      }
      discoveryBar={<StickyDiscoveryBar filters={filterGroups} accentColor="text-purple-500" />}
    >
      <div className="mb-24">
        <FrameworkExplorer
          title="Browse by Framework"
          frameworks={frameworks}
          basePath="/agents/explore?framework="
          accentColor="text-purple-500"
        />
      </div>

      {agents.length === 0 ? (
        <EmptyState
          icon="Bot"
          title="No agents found"
          description="Our autonomous agents are currently being trained. Check back soon!"
          action={
            <Link
              href="/dashboard/agents/new"
              className="bg-primary text-primary-foreground px-6 py-2 rounded-xl font-bold hover:brightness-110 transition-all"
            >
              Create an Agent
            </Link>
          }
        />
      ) : (
        <>
          <MarketplaceGrid
            title="Trending Agents"
            action={
              <Link
                href="/agents/explore"
                className="text-purple-500 hover:underline font-semibold text-sm"
              >
                View all trending
              </Link>
            }
          >
            {trendingAgents.map((agent: any) => (
              <EntityCard
                key={agent._id.toString()}
                id={agent._id.toString()}
                name={agent.name}
                slug={agent.slug}
                basePath="/agents"
                description={agent.description}
                logo={agent.icon}
                creator={agent.createdBy?.toString()}
                framework={agent.framework}
                capabilities={agent.capabilities}
                pricing={agent.pricing}
                isVerified={agent.verified}
                metrics={{
                  downloads: agent.downloads,
                  views: agent.views,
                  rating: agent.rating,
                  updatedAt: agent.updatedAt || new Date(),
                }}
                accentColor="text-purple-500"
              />
            ))}
          </MarketplaceGrid>

          {newAgents.length > 0 && (
            <MarketplaceCarousel
              title="Freshly Deployed"
              description="The newest autonomous agents on the block."
            >
              {newAgents.map((agent: any) => (
                <EntityCard
                  key={agent._id.toString()}
                  id={agent._id.toString()}
                  name={agent.name}
                  slug={agent.slug}
                  basePath="/agents"
                  description={agent.description}
                  logo={agent.icon}
                  framework={agent.framework}
                  metrics={{
                    updatedAt: agent.updatedAt || new Date(),
                  }}
                  accentColor="text-purple-500"
                />
              ))}
            </MarketplaceCarousel>
          )}
        </>
      )}
    </MarketplaceLayout>
  );
}
