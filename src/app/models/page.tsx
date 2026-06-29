import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'AI Models Hub & API Directory | ToolHive',
  description:
    "The world's most comprehensive hub for discovering, benchmarking, and comparing AI models and APIs from every major provider.",
};

export default function ModelsRegistryPage() {
  const trending = [
    {
      type: 'LLM',
      name: 'GPT-4o',
      provider: 'OpenAI',
      latency: '240ms',
      context: '128K',
      slug: 'gpt-4o',
    },
    {
      type: 'LLM',
      name: 'Claude 3.5 Sonnet',
      provider: 'Anthropic',
      latency: '210ms',
      context: '200K',
      slug: 'claude-3-5-sonnet',
    },
    {
      type: 'EMBEDDING',
      name: 'text-embedding-3-large',
      provider: 'OpenAI',
      latency: '80ms',
      context: '8K',
      slug: 'text-embedding-3-large',
    },
    {
      type: 'IMAGE_GEN',
      name: 'Flux.1 Pro',
      provider: 'Black Forest Labs',
      latency: '3.2s',
      context: 'N/A',
      slug: 'flux-1-pro',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      {/* Hero Section */}
      <div className="text-center max-w-4xl mx-auto mb-20">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
          The <span className="text-primary">Intelligence</span> Directory.
        </h1>
        <p className="text-xl text-muted-foreground mb-8">
          Discover, benchmark, and compare models and APIs from every major provider. Build your
          intelligent ecosystem with confidence.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/models/compare"
            className="bg-primary text-primary-foreground px-8 py-4 rounded-xl font-semibold hover:bg-primary/90 transition-colors"
          >
            Compare Models
          </Link>
          <button className="bg-muted text-foreground px-8 py-4 rounded-xl font-semibold hover:bg-muted/80 transition-colors">
            Submit Provider
          </button>
        </div>
      </div>

      {/* Trending Section */}
      <section className="mb-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold">Trending Models</h2>
          <Link href="/models/explore?sort=trending" className="text-primary hover:underline">
            View all
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {trending.map((item, idx) => (
            <Link key={idx} href={`/models/${item.slug}`}>
              <div className="p-6 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-all hover:-translate-y-1 h-full flex flex-col group">
                <div className="flex items-start justify-between mb-4">
                  <div className="text-xs font-semibold px-2 py-1 bg-muted rounded text-muted-foreground">
                    {item.type}
                  </div>
                  <div className="text-xs font-semibold text-primary">{item.provider}</div>
                </div>
                <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                  {item.name}
                </h3>
                <div className="flex flex-col gap-2 mt-auto">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Latency</span>
                    <span className="font-mono text-foreground">{item.latency}</span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Context</span>
                    <span className="font-mono text-foreground">{item.context}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Providers */}
      <section className="mb-20">
        <h2 className="text-3xl font-bold mb-8">Top Providers</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            'OpenAI',
            'Anthropic',
            'Google',
            'Meta',
            'Mistral',
            'Cohere',
            'xAI',
            'DeepSeek',
            'Groq',
            'Together AI',
          ].map((provider) => (
            <div
              key={provider}
              className="p-4 rounded-xl border border-border/50 hover:bg-muted/50 transition-colors cursor-pointer text-center flex items-center justify-center min-h-24"
            >
              <div className="font-bold text-lg">{provider}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
