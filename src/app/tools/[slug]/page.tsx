import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { Metadata } from 'next';
import { EntityIndex } from '@/models/EntityIndex';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Tool as ToolModel } from '@/models/Tool'; // Import Tool model to check original status
import { ToolHeader } from '@/components/tools/ToolHeader';
import { KnowledgePanel } from '@/components/tools/KnowledgePanel';
import { ToolFeatures } from '@/components/tools/ToolFeatures';
import { ToolPricing } from '@/components/tools/ToolPricing';
import { GraphIntegrations } from '@/components/tools/GraphIntegrations';
import { GraphAlternatives } from '@/components/tools/GraphAlternatives';
import { AnalyticsPanel } from '@/components/tools/AnalyticsPanel';

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Ensure the page fetches the tool data for SEO Metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  await connectToDatabase();
  const resolvedParams = await params;

  // We need to check if it's an original to potentially redirect or adjust title
  const toolData = await ToolModel.findOne({ slug: resolvedParams.slug }).lean().exec();
  if (toolData?.isToolHiveOriginal) {
    const studioSlug = resolvedParams.slug.replace('toolhive-', '');
    return { title: `Redirecting to Studio | ToolHive` };
  }

  const tool = await EntityIndex.findOne({ slug: resolvedParams.slug }).lean().exec();

  if (!tool) {
    return { title: 'Tool Not Found | ToolHive' };
  }

  return {
    title: `${tool.title} Reviews, Pricing, & Alternatives | ToolHive`,
    description:
      tool.description || `Discover features, pricing, and alternatives for ${tool.title}.`,
    openGraph: {
      title: `${tool.title} on ToolHive`,
      description: tool.description,
      images: tool.image ? [{ url: tool.image }] : [],
    },
  };
}

export default async function ToolProfilePage({ params }: PageProps) {
  await connectToDatabase();
  const resolvedParams = await params;

  // Protect ToolHive Originals from being rendered in generic tool view
  const toolData = await ToolModel.findOne({ slug: resolvedParams.slug }).lean().exec();
  if (toolData?.isToolHiveOriginal) {
    const studioSlug = resolvedParams.slug.replace('toolhive-', '');
    redirect(`/studio/${studioSlug}`);
  }

  const tool = await EntityIndex.findOne({ slug: resolvedParams.slug }).lean().exec();

  if (!tool) {
    notFound();
  }

  // Serialize Mongoose object for Next.js Server to Client boundaries
  const serializedTool = JSON.parse(JSON.stringify(tool));

  // Generate JSON-LD Schema for rich Google Search results
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.title,
    description: tool.description,
    applicationCategory: tool.type,
    image: tool.image,
    url: tool.url,
    offers: {
      '@type': 'Offer',
      price: tool.pricing === 'Free' ? '0' : undefined,
      priceCurrency: 'USD',
    },
    aggregateRating: tool.qualityScore
      ? {
          '@type': 'AggregateRating',
          ratingValue: (tool.qualityScore / 20).toFixed(1), // Convert 0-100 to 0-5
          reviewCount: 1, // Placeholder until reviews exist
        }
      : undefined,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Inject JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <ToolHeader tool={serializedTool} />

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Column */}
          <div className="lg:col-span-2 space-y-12">
            <section id="overview" className="prose prose-invert max-w-none">
              <h2 className="text-2xl font-bold text-foreground">Overview</h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                {tool.description || 'No detailed description available.'}
              </p>
            </section>

            {tool.tags && tool.tags.length > 0 && <ToolFeatures tags={tool.tags} />}

            <GraphIntegrations toolId={tool._id.toString()} />

            <GraphAlternatives toolId={tool._id.toString()} />
          </div>

          {/* Sidebar Sidebar Column */}
          <div className="space-y-8">
            <KnowledgePanel tool={serializedTool} />
            <ToolPricing pricing={tool.pricing} />
            <AnalyticsPanel popularity={tool.popularity} qualityScore={tool.qualityScore} />
          </div>
        </div>
      </main>
    </div>
  );
}
