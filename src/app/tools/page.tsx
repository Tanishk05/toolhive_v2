import * as React from 'react';
import { ToolService } from '@/services/tool.service';
import { CategoryService } from '@/services/category.service';
import { GlassCard } from '@/components/shared/cards';
import { FilterSidebar } from '@/components/shared/FilterSidebar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { Search } from 'lucide-react';

export const metadata = {
  title: 'AI Tools Directory',
  description: 'Discover, compare, and organize the best AI tools for your workflow.',
};

export default async function ToolsDirectoryPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const toolService = new ToolService();
  const categoryService = new CategoryService();

  const categories = await categoryService.getAllCategories();

  // Parse filters
  const selectedCategories = searchParams.category
    ? (searchParams.category as string).split(',')
    : [];
  const selectedPricing = searchParams.pricing ? (searchParams.pricing as string).split(',') : [];

  // Map category slugs to IDs for the database query
  const categoryIds = categories
    .filter((c: any) => selectedCategories.includes(c.slug))
    .map((c: any) => c._id.toString());

  const query: any = {};
  if (categoryIds.length > 0) query.categories = { $in: categoryIds };
  if (selectedPricing.length > 0) query.pricing = { $in: selectedPricing };

  const tools = await toolService.getTools(query);
  // Let's assume we implement getTools soon, for now let's just use trending.

  const filterGroups = [
    {
      id: 'category',
      title: 'Categories',
      options: categories.map((c: any) => ({ label: c.name, value: c.slug })),
    },
    {
      id: 'pricing',
      title: 'Pricing',
      options: [
        { label: 'Free', value: 'FREE' },
        { label: 'Freemium', value: 'FREEMIUM' },
        { label: 'Paid', value: 'PAID' },
        { label: 'Open Source', value: 'OPEN_SOURCE' },
      ],
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      <div className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-4">AI Tools Directory</h1>
        <p className="text-xl text-muted-foreground max-w-2xl">
          Discover and compare the best artificial intelligence tools tailored for your specific use
          cases.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="sticky top-24">
            <React.Suspense
              fallback={
                <div className="h-96 rounded-xl border border-dashed border-border/50 animate-pulse bg-muted/50" />
              }
            >
              <FilterSidebar groups={filterGroups} />
            </React.Suspense>
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1">
          <div className="flex items-center justify-between mb-8">
            <p className="text-muted-foreground font-semibold">Showing {tools.length} results</p>
            {/* Sort dropdown would go here */}
          </div>

          {tools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {tools.map((tool: any) => (
                <Link
                  key={tool._id.toString()}
                  href={`/tools/${tool.slug}`}
                  className="block h-full"
                >
                  <GlassCard className="h-full flex flex-col transition-all hover:border-primary/50 hover:shadow-floating hover:-translate-y-1 p-8 rounded-[2rem]">
                    <div className="flex items-start gap-4 mb-6">
                      {tool.logo ? (
                        <Image
                          src={tool.logo}
                          alt={tool.name}
                          width={56}
                          height={56}
                          className="w-14 h-14 rounded-2xl object-cover bg-background"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl shrink-0">
                          {tool.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <h3 className="font-bold text-xl mb-1 line-clamp-1">{tool.name}</h3>
                        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground mt-2">
                          <span className="px-2 py-1 rounded-md bg-accent border border-border/50">
                            {tool.pricing}
                          </span>
                          <span className="flex items-center gap-1 text-yellow-500">
                            ★ {tool.ratings?.average || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-base text-muted-foreground leading-relaxed line-clamp-3 mb-6 flex-grow">
                      {tool.description}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-auto pt-6 border-t border-border/50">
                      {tool.tags?.slice(0, 3).map((tag: string) => (
                        <span
                          key={tag}
                          className="text-xs uppercase tracking-wider font-bold text-muted-foreground bg-background px-3 py-1.5 rounded-lg border border-border/50"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </GlassCard>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-32 text-center border rounded-[2rem] border-dashed bg-card/40">
              <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mb-6 border border-border">
                <Search className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-bold mb-3">No tools found</h3>
              <p className="text-lg text-muted-foreground max-w-md mb-8">
                We couldn't find any tools matching your current filters. Try adjusting your search
                criteria.
              </p>
              <Button variant="outline" size="lg" asChild>
                <Link href="/tools">Clear Filters</Link>
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
