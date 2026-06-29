import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Prompts & Workflows | ToolHive',
  description: 'The canonical marketplace for AI Prompts, Workflows, Templates, and Prompt Packs.',
};

export default function PromptsRegistryPage() {
  const trending = [
    {
      type: 'WORKFLOW',
      title: 'Customer Support Triager',
      model: 'Claude 3.5 Sonnet',
      quality: 98,
      slug: 'support-triager',
    },
    {
      type: 'PACK',
      title: 'Startup Founder Pack',
      model: 'Multiple',
      quality: 95,
      slug: 'startup-pack',
    },
    {
      type: 'PROMPT',
      title: 'React Expert Coder',
      model: 'GPT-4o',
      quality: 92,
      slug: 'react-coder',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      {/* Hero Section */}
      <div className="text-center max-w-4xl mx-auto mb-20">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
          Intelligence, <span className="text-primary">Packaged.</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-8">
          Discover, version, and benchmark world-class Prompts, Workflows, and Templates. Stop
          copy-pasting text and start composing intelligent pipelines.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/prompts/explore"
            className="bg-primary text-primary-foreground px-8 py-4 rounded-xl font-semibold hover:bg-primary/90 transition-colors"
          >
            Explore Ecosystem
          </Link>
          <button className="bg-muted text-foreground px-8 py-4 rounded-xl font-semibold hover:bg-muted/80 transition-colors">
            Publish Workflow
          </button>
        </div>
      </div>

      {/* Trending Section */}
      <section className="mb-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold">Trending Workflows & Packs</h2>
          <Link href="/prompts/explore?sort=trending" className="text-primary hover:underline">
            View all
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trending.map((item, idx) => (
            <Link key={idx} href={`/prompts/${item.slug}`}>
              <div className="p-6 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-all hover:-translate-y-1 h-full flex flex-col group">
                <div className="flex items-start justify-between mb-4">
                  <div className="text-xs font-semibold px-2 py-1 bg-muted rounded text-muted-foreground">
                    {item.type}
                  </div>
                  <div className="text-xs font-semibold px-2 py-1 bg-green-500/10 text-green-500 rounded">
                    Q-Score: {item.quality}
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-6 flex-1">
                  Optimized for <span className="font-semibold text-foreground">{item.model}</span>.
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mb-20">
        <h2 className="text-3xl font-bold mb-8">Browse by Type</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'Prompts', desc: 'Single-node intelligence' },
            { name: 'Workflows', desc: 'Multi-node visual chains' },
            { name: 'Templates', desc: 'Reusable document structures' },
            { name: 'Packs', desc: 'Curated workflow bundles' },
          ].map((cat) => (
            <div
              key={cat.name}
              className="p-6 rounded-xl border border-border/50 hover:bg-muted/50 transition-colors cursor-pointer text-center"
            >
              <div className="font-bold text-lg mb-2">{cat.name}</div>
              <div className="text-sm text-muted-foreground">{cat.desc}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
