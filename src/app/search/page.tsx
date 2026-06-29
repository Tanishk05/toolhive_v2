import * as React from 'react';
import { SearchService } from '@/services/search.service';
import { GlassCard } from '@/components/shared/cards';
import { WorkflowCard } from '@/components/shared/WorkflowCard';
import { CollectionCard } from '@/components/shared/CollectionCard';
import { Search, Compass } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'Search AI Ecosystem',
  description: 'Search across tools, workflows, collections and categories.',
};

export default async function SearchPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const searchService = new SearchService();
  const query = (searchParams.q as string) || '';

  let results: {
    tools: any[];
    workflows: any[];
    collections: any[];
    blogs: any[];
  } = {
    tools: [],
    workflows: [],
    collections: [],
    blogs: [],
  };

  if (query) {
    results = await searchService.globalSearch(query, 6);
  }

  const trendingSearches = await searchService.getTrendingSearches();

  const hasResults =
    query &&
    (results.tools.length > 0 ||
      results.workflows.length > 0 ||
      results.collections.length > 0 ||
      results.blogs.length > 0);

  return (
    <div className="container mx-auto px-4 py-12 md:py-16 max-w-5xl">
      <div className="mb-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-6 flex items-center gap-3">
          <Search className="h-8 w-8 text-primary" /> Search
        </h1>

        {/* Search Input handled by layout/navbar usually, but providing a fallback here if needed */}
        <form action="/search" className="relative max-w-2xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search for tools, workflows, or collections..."
            className="w-full h-14 pl-12 pr-4 rounded-2xl border border-border bg-card text-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-sm"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {!query ? (
        <div className="space-y-8">
          <div>
            <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
              <Compass className="h-5 w-5 text-muted-foreground" /> Trending Searches
            </h3>
            <div className="flex flex-wrap gap-2">
              {trendingSearches.map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="px-4 py-2 bg-accent/50 hover:bg-primary/20 hover:text-primary transition-colors border border-border/50 rounded-xl text-sm"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : hasResults ? (
        <div className="space-y-16">
          <p className="text-muted-foreground -mt-8">
            Showing results for <span className="text-foreground font-semibold">"{query}"</span>
          </p>

          {/* Tools Results */}
          {results.tools.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-6 border-b border-border/50 pb-4">
                <h2 className="text-2xl font-bold">Tools</h2>
                <Link href={`/tools?q=${query}`} className="text-sm text-primary hover:underline">
                  View all
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.tools.map((tool: any) => (
                  <Link key={tool._id} href={`/tools/${tool.slug}`} className="block">
                    <GlassCard className="p-4 flex items-center gap-4 hover:border-primary/50 transition-colors">
                      {tool.logo ? (
                        <img
                          src={tool.logo}
                          alt={tool.name}
                          className="w-10 h-10 rounded-lg object-cover bg-background"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {tool.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <h4 className="font-semibold text-sm line-clamp-1">{tool.name}</h4>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {tool.shortDescription}
                        </p>
                      </div>
                    </GlassCard>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Workflows Results */}
          {results.workflows.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-6 border-b border-border/50 pb-4">
                <h2 className="text-2xl font-bold">Workflows</h2>
                <Link
                  href={`/workflows?q=${query}`}
                  className="text-sm text-primary hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {results.workflows.map((workflow: any) => (
                  <WorkflowCard key={workflow._id} workflow={workflow} />
                ))}
              </div>
            </section>
          )}

          {/* Collections Results */}
          {results.collections.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-6 border-b border-border/50 pb-4">
                <h2 className="text-2xl font-bold">Collections</h2>
                <Link
                  href={`/collections?q=${query}`}
                  className="text-sm text-primary hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.collections.map((collection: any) => (
                  <CollectionCard key={collection._id} collection={collection} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center border rounded-2xl border-dashed bg-accent/10">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-semibold mb-2">No results found</h3>
          <p className="text-muted-foreground max-w-md mb-8">
            We couldn't find anything matching "{query}". Try searching for different keywords or
            check your spelling.
          </p>
          <Link
            href="/discover"
            className="bg-primary text-primary-foreground px-6 py-3 rounded-full font-medium hover:bg-primary/90 transition-colors"
          >
            Browse Ecosystem
          </Link>
        </div>
      )}
    </div>
  );
}
