import React from 'react';
import { Metadata } from 'next';
import { ResearchService } from '@/services/observatory/research.service';
import { ResearchHero } from '@/components/research/ResearchHero';
import { ResearchPaperCard } from '@/components/research/ResearchPaperCard';
import { TopTopicsSidebar } from '@/components/research/TopTopicsSidebar';
import { FeaturedPapers } from '@/components/research/FeaturedPapers';
import { EmptyState } from '@/components/shared/EmptyState';

export const metadata: Metadata = {
  title: 'AI Research Observatory | ToolHive',
  description:
    'Discover the latest breakthrough papers in AI, machine learning, and neural architectures.',
};

export const revalidate = 60;

export default async function ResearchHubPage() {
  // 1. Fetch Latest Papers from arXiv
  const latestPapers = await ResearchService.getLatestPapers(30);

  // 2. Derive Featured Papers for the Sidebar (top 5 most recently updated or just the first 5)
  const featuredPapers = latestPapers.slice(0, 5);

  // 3. Aggregate Top Topics across the fetched arXiv papers
  const topicCounts: Record<string, number> = {};
  latestPapers.forEach((paper) => {
    paper.categories.forEach((category) => {
      topicCounts[category] = (topicCounts[category] || 0) + 1;
    });
  });

  const topTopics = Object.entries(topicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([topic, count]) => ({ _id: topic, count }));

  // We don't need to serialize Mongoose objects anymore, they are plain objects
  const serializedLatest = latestPapers.slice(5); // Show the rest in the main feed
  const serializedFeatured = featuredPapers;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-[1400px]">
      <ResearchHero />

      {serializedLatest.length > 0 || serializedFeatured.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Feed Column (8/12) */}
          <main className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold tracking-tight">Latest Submissions</h2>
              <span className="text-sm font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">
                {serializedLatest.length} Papers
              </span>
            </div>

            {serializedLatest.map((paper: any) => (
              <ResearchPaperCard key={paper.id} paper={paper} />
            ))}
          </main>

          {/* Sidebar Column (4/12) */}
          <aside className="lg:col-span-4 flex flex-col gap-6">
            <FeaturedPapers papers={serializedFeatured} />
            <TopTopicsSidebar topics={topTopics} />

            {/* Newsletter CTA */}
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 mt-4">
              <h3 className="font-bold text-lg mb-2 text-foreground">Weekly Intelligence</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Get the top 5 most important AI research papers delivered to your inbox every
                Monday.
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="name@company.com"
                  className="flex-1 rounded-lg bg-background border border-border/50 px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
                <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors">
                  Join
                </button>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <EmptyState
          title="Initializing Research Hub"
          description="We are currently syncing with arXiv and major conferences to index the latest AI research. Check back shortly."
          icon="FlaskConical"
          suggestedActions={[
            { label: 'View Trending Models', href: '/models', icon: 'Brain' },
            { label: 'Go to Observatory', href: '/observatory', icon: 'Telescope' },
          ]}
        />
      )}
    </div>
  );
}
