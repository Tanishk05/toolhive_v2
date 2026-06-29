import React from 'react';
import { notFound } from 'next/navigation';
import { Agent } from '@/models/Agent';
import { connectToDatabase } from '@/lib/db/mongoose';
import Link from 'next/link';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  await connectToDatabase();
  const agent = await Agent.findOne({ slug: params.slug });
  if (!agent) return { title: 'Not Found' };

  return {
    title: `${agent.name} AI Agent | ToolHive`,
    description: agent.tagline,
  };
}

export default async function AgentDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  await connectToDatabase();

  // Replace with actual DB query when seeded
  // const agent = await Agent.findOne({ slug: params.slug });
  const agent = {
    name: 'ResearchGPT',
    tagline: 'Autonomous web researcher and data synthesizer',
    description:
      'ResearchGPT acts as a tireless autonomous researcher. Give it a topic, and it will browse the web, read PDFs, extract data, and compile comprehensive markdown reports complete with citations.',
    framework: 'LangGraph',
    supportedModels: ['gpt-4o', 'claude-3.5-sonnet'],
    capabilities: ['Web Search', 'Data Extraction', 'Report Writing'],
    rating: 4.9,
    downloads: 12500,
    license: 'MIT',
    pricing: 'FREE',
    repository: 'https://github.com/example/researchgpt',
  };

  if (!agent) notFound();

  return (
    <div className="container mx-auto px-4 py-16 md:py-32 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-12 items-start mb-24">
        <div className="w-32 h-32 md:w-40 md:h-40 rounded-[2rem] bg-primary/10 flex items-center justify-center text-primary text-5xl font-bold shrink-0 border border-primary/20 shadow-soft">
          {agent.name.charAt(0)}
        </div>
        <div className="flex-1 w-full">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <h1 className="text-5xl font-bold tracking-tight">{agent.name}</h1>
              <p className="text-2xl text-muted-foreground mt-4 max-w-2xl leading-relaxed">
                {agent.tagline}
              </p>
            </div>
            <div className="flex gap-4 shrink-0">
              <button className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold text-lg hover:bg-primary/90 transition-all shadow-soft hover:shadow-floating">
                Install Agent
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mt-8">
            <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground bg-muted/50 px-4 py-2 rounded-xl border border-border/50">
              <span className="text-foreground">Framework:</span> {agent.framework}
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground bg-muted/50 px-4 py-2 rounded-xl border border-border/50">
              <span className="text-foreground">License:</span> {agent.license}
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground bg-muted/50 px-4 py-2 rounded-xl border border-border/50">
              <span className="text-foreground">Pricing:</span> {agent.pricing}
            </div>
            <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground bg-muted/50 px-4 py-2 rounded-xl border border-border/50">
              <span className="text-yellow-500">★ {agent.rating}</span> (
              {agent.downloads.toLocaleString()} installs)
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-16">
          <section>
            <h2 className="text-3xl font-bold mb-6 tracking-tight">About</h2>
            <div className="prose prose-invert prose-lg max-w-none text-muted-foreground leading-relaxed">
              <p>{agent.description}</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Installation</h2>
            <div className="bg-[#0d1117] border border-border rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  Terminal
                </span>
                <button className="text-xs text-muted-foreground hover:text-foreground">
                  Copy
                </button>
              </div>
              <code className="text-green-400 font-mono">
                pip install {agent.name.toLowerCase()}
                <br />
                {agent.name.toLowerCase()} init
              </code>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-8">
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-lg mb-4">Capabilities</h3>
            <div className="flex flex-wrap gap-2">
              {agent.capabilities.map((cap) => (
                <span key={cap} className="bg-muted px-3 py-1.5 rounded-lg text-sm">
                  {cap}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-lg mb-4">Supported Models</h3>
            <div className="space-y-3">
              {agent.supportedModels.map((model) => (
                <div key={model} className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium">{model}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-lg mb-4">Links</h3>
            <a
              href={agent.repository}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between group"
            >
              <span className="text-muted-foreground group-hover:text-foreground transition-colors">
                GitHub Repository
              </span>
              <span className="text-muted-foreground group-hover:text-foreground">→</span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
