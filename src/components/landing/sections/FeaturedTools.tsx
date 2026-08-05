import * as React from 'react';
import { ToolService } from '@/services/tool.service';
import { GlassCard } from '@/components/shared/cards';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export async function FeaturedTools() {
  const toolService = new ToolService();
  const toolsResult = await toolService.getTrendingTools();

  // Since getTrendingTools might return a string (from cache) or array
  const tools = typeof toolsResult === 'string' ? JSON.parse(toolsResult) : toolsResult;

  return (
    <section className="py-24 relative">
      <div className="container px-6 mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Featured AI Tools
            </h2>
            <p className="text-lg text-muted-foreground">
              Discover the most powerful and highly-rated AI tools handpicked by the ToolHive
              community.
            </p>
          </div>
          <Link href="/discover">
            <Button variant="outline" className="hidden md:inline-flex">
              Explore All Tools
            </Button>
          </Link>
        </div>

        {tools.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.slice(0, 6).map((tool: any) => (
              <GlassCard
                key={tool._id.toString()}
                className="p-6 flex flex-col h-full group hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="h-12 w-12 rounded-xl bg-foreground/5 flex items-center justify-center overflow-hidden">
                    {tool.logoUrl ? (
                      <img
                        src={tool.logoUrl}
                        alt={tool.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Icon name="Box" size={24} className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground bg-foreground/5 px-2 py-1 rounded-full">
                    <Icon name="ArrowUp" size={14} />
                    {tool.upvotes || 0}
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                  {tool.name}
                </h3>
                <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{tool.tagline}</p>
                <div className="mt-auto flex flex-wrap gap-2">
                  {tool.categories?.slice(0, 2).map((cat: string) => (
                    <span
                      key={cat}
                      className="text-xs px-2 py-1 rounded-md bg-foreground/5 text-muted-foreground"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-foreground/5 border border-border rounded-2xl border-dashed">
            <h3 className="text-xl font-semibold mb-2">Ecosystem is building...</h3>
            <p className="text-muted-foreground text-center max-w-md">
              We are currently curating the first batch of enterprise-grade AI tools. Check back
              soon.
            </p>
          </div>
        )}

        <div className="mt-10 md:hidden flex justify-center">
          <Link href="/discover" className="w-full">
            <Button variant="outline" className="w-full">
              Explore All Tools
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
