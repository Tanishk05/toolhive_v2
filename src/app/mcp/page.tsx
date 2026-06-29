import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'MCP Server Registry | ToolHive',
  description:
    "The world's largest registry for Model Context Protocol (MCP) servers. Discover, validate, and install MCPs to give your AI superpowers.",
};

export default function MCPRegistryPage() {
  const trendingMCPs = [
    {
      name: 'PostgreSQL MCP',
      language: 'TypeScript',
      capabilities: ['Read/Write DB', 'Schema Tools'],
      securityScore: 92,
    },
    {
      name: 'GitHub Universe',
      language: 'Go',
      capabilities: ['Read Repos', 'Create PRs'],
      securityScore: 88,
    },
    {
      name: 'AWS Cloud Integration',
      language: 'Python',
      capabilities: ['S3', 'EC2', 'Lambda'],
      securityScore: 95,
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      {/* Hero Section */}
      <div className="text-center max-w-4xl mx-auto mb-20">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
          The <span className="text-primary">MCP</span> Registry
        </h1>
        <p className="text-xl text-muted-foreground mb-8">
          The canonical ecosystem for Model Context Protocol servers. Securely connect your agents
          and LLMs to any database, API, or filesystem.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/mcp/explore"
            className="bg-primary text-primary-foreground px-8 py-4 rounded-xl font-semibold hover:bg-primary/90 transition-colors"
          >
            Explore Servers
          </Link>
          <button className="bg-muted text-foreground px-8 py-4 rounded-xl font-semibold hover:bg-muted/80 transition-colors">
            Publish Server
          </button>
        </div>
      </div>

      {/* Trending MCPs */}
      <section className="mb-32">
        <div className="flex items-center justify-between mb-12">
          <h2 className="text-4xl font-bold tracking-tight">Trending MCPs</h2>
          <Link
            href="/mcp/explore?sort=trending"
            className="text-primary hover:underline font-semibold"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {trendingMCPs.map((mcp, idx) => (
            <Link key={idx} href={`/mcp/${mcp.name.toLowerCase().replace(/ /g, '-')}`}>
              <div className="p-8 rounded-[2rem] border border-border/50 bg-card/40 backdrop-blur-md hover:border-primary/50 transition-all hover:-translate-y-1 hover:shadow-floating h-full flex flex-col group">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl">
                    {mcp.name.charAt(0)}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="text-xs font-bold px-3 py-1.5 bg-green-500/10 border border-green-500/20 text-green-500 rounded-lg flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-500"></span> Sec:{' '}
                      {mcp.securityScore}
                    </div>
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">
                  {mcp.name}
                </h3>
                <p className="text-base text-muted-foreground mb-8 flex-1 leading-relaxed">
                  Built with <span className="font-semibold text-foreground">{mcp.language}</span>.
                </p>
                <div className="flex flex-wrap gap-2 mt-auto pt-6 border-t border-border/50">
                  {mcp.capabilities.map((cap) => (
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

      {/* Categories */}
      <section className="mb-32">
        <h2 className="text-4xl font-bold mb-12 tracking-tight">Browse by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            'Databases',
            'Cloud Providers',
            'Developer Tools',
            'Productivity',
            'Finance',
            'Social Media',
            'Communication',
            'Custom',
          ].map((cat) => (
            <Link key={cat} href={`/mcp/explore?category=${cat}`}>
              <div className="p-8 text-center rounded-[2rem] border border-border/50 bg-card/40 backdrop-blur-sm hover:border-primary/50 hover:bg-card transition-all hover:shadow-soft group">
                <div className="font-bold text-lg group-hover:text-primary transition-colors">
                  {cat}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
