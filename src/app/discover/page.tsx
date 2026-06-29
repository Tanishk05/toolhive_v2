import * as React from 'react';
import { ToolService } from '@/services/tool.service';
import { WorkflowService } from '@/services/workflow.service';
import { CollectionService } from '@/services/collection.service';
import { GlassCard } from '@/components/shared/cards';
import { WorkflowCard } from '@/components/shared/WorkflowCard';
import { CollectionCard } from '@/components/shared/CollectionCard';
import { ArrowRight, Sparkles, TrendingUp, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const metadata = {
  title: 'Discover - ToolHive AI Operating System',
  description:
    'Your personalized AI discovery feed. Find the latest tools, workflows, and collections.',
};

export default async function DiscoverPage() {
  const toolService = new ToolService();
  const workflowService = new WorkflowService();
  const collectionService = new CollectionService();

  const [trendingTools, trendingWorkflows, trendingCollections] = await Promise.all([
    toolService.getTrendingTools(6),
    workflowService.getTrendingWorkflows(4),
    collectionService.getTrendingCollections(3),
  ]);

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 space-y-24">
      {/* Premium Hero Section */}
      <section className="relative rounded-3xl overflow-hidden bg-accent/20 border border-border/50 px-6 py-20 text-center flex flex-col items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-purple-500/10 opacity-50" />
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="flex items-center justify-center bg-primary/10 text-primary p-2 rounded-full">
              <Compass className="h-6 w-6" />
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Your AI Command Center
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Discover the tools, workflows, and stacks that the world's most productive teams are
            using.
          </p>
          <div className="flex justify-center">
            <Button size="lg" className="rounded-full h-12 px-8 text-base" asChild>
              <Link href="/search">
                <Sparkles className="mr-2 h-5 w-5" /> Search the Ecosystem
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Trending Collections */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <TrendingUp className="text-primary h-6 w-6" /> Trending Stacks
            </h2>
            <p className="text-muted-foreground mt-2">
              Curated collections of tools that work perfectly together.
            </p>
          </div>
          <Button variant="ghost" asChild className="hidden md:flex">
            <Link href="/collections">
              View All <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trendingCollections.map((collection: any) => (
            <CollectionCard key={collection._id.toString()} collection={collection} />
          ))}
        </div>
        <div className="mt-6 flex justify-center md:hidden">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/collections">View All Stacks</Link>
          </Button>
        </div>
      </section>

      {/* Featured Workflows */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold">Automated Workflows</h2>
            <p className="text-muted-foreground mt-2">
              Save hours of manual work with these step-by-step guides.
            </p>
          </div>
          <Button variant="ghost" asChild className="hidden md:flex">
            <Link href="/workflows">
              View All <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {trendingWorkflows.map((workflow: any) => (
            <WorkflowCard key={workflow._id.toString()} workflow={workflow} />
          ))}
        </div>
        <div className="mt-6 flex justify-center md:hidden">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/workflows">View All Workflows</Link>
          </Button>
        </div>
      </section>

      {/* Top AI Tools */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold">Top Ranked Tools</h2>
            <p className="text-muted-foreground mt-2">
              The highest-rated artificial intelligence software right now.
            </p>
          </div>
          <Button variant="ghost" asChild className="hidden md:flex">
            <Link href="/tools">
              Directory <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trendingTools.map((tool: any) => (
            <Link key={tool._id.toString()} href={`/tools/${tool.slug}`} className="block h-full">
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
                    <h3 className="font-semibold text-lg line-clamp-1">{tool.name}</h3>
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
        <div className="mt-6 flex justify-center md:hidden">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/tools">View Directory</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
