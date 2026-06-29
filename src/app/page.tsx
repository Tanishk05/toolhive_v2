import * as React from 'react';
import Link from 'next/link';
import { PublicNav } from '@/components/layout/public-nav';
import { Footer } from '@/components/layout/footer';
import { UniversalSearch } from '@/components/search/UniversalSearch';
import { EcosystemShowcase } from '@/components/landing/sections/EcosystemShowcase';
import { NewsMagazine } from '@/components/landing/sections/NewsMagazine';
import { PlatformStats } from '@/components/landing/sections/PlatformStats';
import { ThreeBackground } from '@/components/landing/hero/ThreeBackground';
import {
  Bot,
  Server,
  Brain,
  MessagesSquare,
  Telescope,
  Users,
  ArrowRight,
  Activity,
  Database,
  TrendingUp,
} from 'lucide-react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Tool } from '@/models/content';
import { Agent } from '@/models/Agent';
import { ModelWorkspace } from '@/models/ModelWorkspace';
import { MCPWorkspace } from '@/models/MCPWorkspace';
import { NewsArticle } from '@/models/NewsArticle';
import { User } from '@/models/core';
import { formatDistanceToNow } from 'date-fns';

export const metadata = {
  title: 'ToolHive — The AI Ecosystem Platform',
  description:
    "The world's most intelligent AI ecosystem platform. Discover tools, agents, MCP servers, models, and research — all connected in one place.",
};

const QUICK_LINKS = [
  { label: 'Agents', href: '/agents', icon: Bot },
  { label: 'MCP Servers', href: '/mcp', icon: Server },
  { label: 'Models', href: '/models', icon: Brain },
  { label: 'Prompts', href: '/prompts', icon: MessagesSquare },
  { label: 'Observatory', href: '/observatory', icon: Telescope },
  { label: 'Community', href: '/community', icon: Users },
];

export const revalidate = 60; // ISR cache for 60 seconds

export default async function HomePage() {
  await connectToDatabase();

  const [
    trendingAgents,
    topModels,
    popularMCPs,
    totalTools,
    totalAgents,
    totalUsers,
    totalMCPs,
    articles,
  ] = await Promise.all([
    Agent.find({ status: 'PUBLISHED' })
      .sort({ downloads: -1, views: -1 })
      .limit(4)
      .populate('createdBy', 'name')
      .lean(),
    ModelWorkspace.find({ visibility: 'PUBLIC' }).sort({ createdAt: -1 }).limit(4).lean(),
    MCPWorkspace.find({ visibility: 'PUBLIC' })
      .sort({ createdAt: -1 })
      .limit(4)
      .populate('createdBy', 'name')
      .lean(),
    Tool.countDocuments({ status: 'PUBLISHED' }),
    Agent.countDocuments({ status: 'PUBLISHED' }),
    User.countDocuments(),
    MCPWorkspace.countDocuments({ visibility: 'PUBLIC' }),
    NewsArticle.find({ status: 'PUBLISHED' }).sort({ publishedAt: -1 }).limit(4).lean(),
  ]);

  const formattedArticles = articles.map((article: any) => ({
    title: article.title,
    summary: article.summary,
    source: article.source,
    time: formatDistanceToNow(new Date(article.publishedAt || article.createdAt), {
      addSuffix: true,
    }),
    tag: article.categories?.[0] || 'NEWS',
    slug: article.slug,
  }));

  const stats = {
    totalTools,
    totalAgents,
    totalMCPs,
    totalUsers,
  };

  // Convert ObjectIds to strings to avoid Next.js serialization warnings
  const serializedAgents = trendingAgents.map((a) => JSON.parse(JSON.stringify(a)));
  const serializedModels = topModels.map((m) => JSON.parse(JSON.stringify(m)));
  const serializedMCPs = popularMCPs.map((m) => JSON.parse(JSON.stringify(m)));

  return (
    <div className="bg-background selection:bg-primary/30 min-h-screen">
      <PublicNav />
      <main className="flex flex-col">
        {/* ── Hero: 100vh with Three.js Background ── */}
        <section className="relative min-h-[95vh] flex flex-col items-center justify-center pt-32 pb-16 overflow-hidden">
          <ThreeBackground />

          <div className="container px-6 mx-auto relative z-10 w-full">
            <div className="text-center max-w-5xl mx-auto mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold tracking-wide uppercase mb-8 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                ToolHive OS is now live
              </div>
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter mb-8 leading-[1.05]">
                The intelligence <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-muted-foreground to-primary animate-gradient bg-300%">
                  ecosystem
                </span>
                .
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto font-medium leading-relaxed">
                A single unified platform to discover, build, and deploy the world's best AI tools,
                agents, models, and workflows.
              </p>
            </div>

            <UniversalSearch />

            {/* Quick Links */}
            <div className="flex flex-wrap justify-center gap-4 mt-12">
              {QUICK_LINKS.map((link) => (
                <Link key={link.href} href={link.href}>
                  <div className="group flex items-center gap-2 px-6 py-3 rounded-full bg-card/60 backdrop-blur-md border border-border/50 hover:border-primary/50 hover:bg-card transition-all text-sm font-bold cursor-pointer shadow-sm hover:shadow-lg hover:-translate-y-0.5">
                    <link.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    <span>{link.label}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── Dynamic Ecosystem Showcase ── */}
        <div className="container px-6 mx-auto">
          <EcosystemShowcase
            trendingAgents={serializedAgents}
            topModels={serializedModels}
            popularMCPs={serializedMCPs}
          />
        </div>

        {/* ── Platform Statistics ── */}
        <div className="container px-6 mx-auto">
          <PlatformStats stats={stats} />
        </div>

        {/* ── News & Research Magazine ── */}
        <div className="container px-6 mx-auto">
          <NewsMagazine articles={formattedArticles} />
        </div>

        {/* ── Premium CTA ── */}
        <section className="py-[120px] md:py-[180px] relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-full max-h-[800px] bg-primary/20 blur-[150px] rounded-full pointer-events-none" />

          <div className="container px-6 mx-auto relative z-10">
            <div className="bg-card/40 backdrop-blur-3xl border border-border/50 rounded-[3rem] p-12 md:p-24 text-center max-w-5xl mx-auto shadow-2xl">
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-6 leading-tight">
                Stop searching. <br /> Start building.
              </h2>
              <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-12 font-medium">
                Join 140,000+ developers and teams building the next generation of AI applications
                on ToolHive.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <Link href="/register" className="w-full sm:w-auto">
                  <button className="group w-full sm:w-auto h-16 px-10 rounded-full bg-primary text-primary-foreground font-bold text-lg hover:scale-105 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2">
                    Create free workspace{' '}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </Link>
                <Link href="/enterprise" className="w-full sm:w-auto">
                  <button className="w-full sm:w-auto h-16 px-10 rounded-full bg-card border border-border/50 hover:bg-muted font-bold text-lg transition-colors shadow-sm">
                    Contact Sales
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
