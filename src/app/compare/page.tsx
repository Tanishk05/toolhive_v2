import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { connectToDatabase } from '@/lib/db/mongoose';
import { EntityIndex, IEntityIndex } from '@/models/EntityIndex';
import { PublishingEngine } from '@/lib/seo/PublishingEngine';
import { SchemaGenerator } from '@/lib/seo/SchemaGenerator';
import Image from 'next/image';
import Link from 'next/link';

interface ComparePageProps {
  searchParams: { tools?: string }; // e.g. ?tools=cursor,github-copilot
}

export async function generateMetadata({ searchParams }: ComparePageProps): Promise<Metadata> {
  const slugs = searchParams.tools?.split(',') || [];
  if (slugs.length !== 2) return { title: 'Compare Tools | ToolHive' };

  await connectToDatabase();
  const [toolA, toolB] = await Promise.all([
    EntityIndex.findOne({ slug: slugs[0] }).lean().exec(),
    EntityIndex.findOne({ slug: slugs[1] }).lean().exec(),
  ]);

  if (!toolA || !toolB) return { title: 'Compare Tools | ToolHive' };

  return {
    title: `${toolA.title} vs ${toolB.title} - Which is better? | ToolHive`,
    description: `Compare ${toolA.title} and ${toolB.title} features, pricing, pros, cons, and community reviews to find the best tool for your workflow.`,
    alternates: {
      canonical: `https://toolhive.com/compare?tools=${toolA.slug},${toolB.slug}`,
    },
  };
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const slugs = searchParams.tools?.split(',') || [];

  if (slugs.length !== 2) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Compare Tools</h1>
        <p className="text-muted-foreground">Please select exactly two tools to compare.</p>
      </div>
    );
  }

  await connectToDatabase();

  const [toolA, toolB] = await Promise.all([
    EntityIndex.findOne({ slug: slugs[0] }).lean().exec() as unknown as Partial<IEntityIndex>,
    EntityIndex.findOne({ slug: slugs[1] }).lean().exec() as unknown as Partial<IEntityIndex>,
  ]);

  if (!toolA || !toolB) {
    notFound();
  }

  const publishingEngine = new PublishingEngine();

  // Quality Gate: Only render the page if it's considered high-quality content
  if (!publishingEngine.canPublishComparison(toolA, toolB)) {
    // Return a 404 to tell search engines this "thin" URL does not exist/should not be indexed
    notFound();
  }

  // Generate Breadcrumbs Schema
  const breadcrumbs = SchemaGenerator.generateBreadcrumbs([
    { name: 'Home', url: '/' },
    { name: 'Compare', url: '/compare' },
    { name: `${toolA.title} vs ${toolB.title}`, url: `/compare?tools=${toolA.slug},${toolB.slug}` },
  ]);

  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-foreground">
            {toolA.title} <span className="text-muted-foreground mx-4 font-light">vs</span>{' '}
            {toolB.title}
          </h1>
          <p className="text-xl text-muted-foreground">
            Head-to-head comparison to help you choose the right tool.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          {/* Tool A Column */}
          <div className="bg-card border border-border/50 rounded-3xl p-8 flex flex-col items-center text-center shadow-lg">
            <div className="w-24 h-24 rounded-2xl bg-muted border border-border/50 mb-6 flex items-center justify-center overflow-hidden">
              {toolA.image ? (
                <Image
                  src={toolA.image}
                  alt={toolA.title!}
                  width={96}
                  height={96}
                  className="object-cover"
                />
              ) : (
                <span className="text-3xl font-bold text-muted-foreground">
                  {toolA.title?.charAt(0)}
                </span>
              )}
            </div>
            <h2 className="text-3xl font-bold mb-2">{toolA.title}</h2>
            <p className="text-muted-foreground mb-8 line-clamp-3">{toolA.description}</p>
            <Link
              href={`/tools/${toolA.slug}`}
              className="mt-auto px-6 py-3 w-full bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-colors"
            >
              View Full Profile
            </Link>
          </div>

          {/* Tool B Column */}
          <div className="bg-card border border-border/50 rounded-3xl p-8 flex flex-col items-center text-center shadow-lg">
            <div className="w-24 h-24 rounded-2xl bg-muted border border-border/50 mb-6 flex items-center justify-center overflow-hidden">
              {toolB.image ? (
                <Image
                  src={toolB.image}
                  alt={toolB.title!}
                  width={96}
                  height={96}
                  className="object-cover"
                />
              ) : (
                <span className="text-3xl font-bold text-muted-foreground">
                  {toolB.title?.charAt(0)}
                </span>
              )}
            </div>
            <h2 className="text-3xl font-bold mb-2">{toolB.title}</h2>
            <p className="text-muted-foreground mb-8 line-clamp-3">{toolB.description}</p>
            <Link
              href={`/tools/${toolB.slug}`}
              className="mt-auto px-6 py-3 w-full bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-colors"
            >
              View Full Profile
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
