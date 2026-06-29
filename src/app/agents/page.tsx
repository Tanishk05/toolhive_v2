import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'AI Agent Marketplace | ToolHive',
  description:
    "Discover, compare, and install autonomous AI agents. The world's largest directory for CrewAI, AutoGen, LangGraph, and custom agents.",
};

export default async function AgentsMarketplacePage() {
  // In a real implementation, we would fetch trending agents from the database here.
  const trendingAgents = [
    {
      name: 'Devin Clone',
      framework: 'OpenDevin',
      capabilities: ['Code Generation', 'DevOps'],
      rating: 4.8,
    },
    {
      name: 'ResearchGPT',
      framework: 'LangGraph',
      capabilities: ['Research', 'Data Analysis'],
      rating: 4.9,
    },
    { name: 'SalesBot', framework: 'CrewAI', capabilities: ['Sales', 'Email'], rating: 4.5 },
  ];

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      {/* Hero Section */}
      <div className="text-center max-w-4xl mx-auto mb-20">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
          The AI Agent <span className="text-primary">Marketplace</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-8">
          Discover, compare, and install autonomous agents. From local coding assistants to
          enterprise sales fleets.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/agents/explore"
            className="bg-primary text-primary-foreground px-8 py-4 rounded-xl font-semibold hover:bg-primary/90 transition-colors"
          >
            Explore Agents
          </Link>
          <Link
            href="/dashboard/agents/new"
            className="bg-muted text-foreground px-8 py-4 rounded-xl font-semibold hover:bg-muted/80 transition-colors"
          >
            Publish an Agent
          </Link>
        </div>
      </div>

      {/* Trending Agents */}
      <section className="mb-32">
        <div className="flex items-center justify-between mb-12">
          <h2 className="text-4xl font-bold tracking-tight">Trending Agents</h2>
          <Link
            href="/agents/explore?sort=trending"
            className="text-primary hover:underline font-semibold"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {trendingAgents.map((agent, idx) => (
            <Link key={idx} href={`/agents/${agent.name.toLowerCase().replace(' ', '-')}`}>
              <div className="p-8 rounded-[2rem] border border-border/50 bg-card/40 backdrop-blur-md hover:border-primary/50 transition-all hover:-translate-y-1 hover:shadow-floating h-full flex flex-col group">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl">
                    {agent.name.charAt(0)}
                  </div>
                  <div className="text-sm font-bold bg-accent px-3 py-1.5 rounded-lg border border-border/50 text-yellow-500 flex items-center gap-1">
                    ★ {agent.rating}
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">
                  {agent.name}
                </h3>
                <p className="text-base text-muted-foreground mb-8 flex-1 leading-relaxed">
                  Built with{' '}
                  <span className="font-semibold text-foreground">{agent.framework}</span>.
                </p>
                <div className="flex flex-wrap gap-2 mt-auto pt-6 border-t border-border/50">
                  {agent.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="text-xs uppercase tracking-wider font-bold bg-background border border-border/50 px-3 py-1.5 rounded-lg text-muted-foreground"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Framework Directory */}
      <section className="mb-32">
        <h2 className="text-4xl font-bold mb-12 tracking-tight">Browse by Framework</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            'CrewAI',
            'AutoGen',
            'LangGraph',
            'OpenHands',
            'SmolAgents',
            'n8n',
            'Mastra',
            'Custom',
          ].map((framework) => (
            <Link key={framework} href={`/agents/explore?framework=${framework}`}>
              <div className="p-8 text-center rounded-[2rem] border border-border/50 bg-card/40 backdrop-blur-sm hover:border-primary/50 hover:bg-card transition-all hover:shadow-soft group">
                <div className="font-bold text-lg group-hover:text-primary transition-colors">
                  {framework}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
