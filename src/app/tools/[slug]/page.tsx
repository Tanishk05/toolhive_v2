import * as React from 'react';
import { notFound } from 'next/navigation';
import { ToolService } from '@/services/tool.service';
import { InteractionService } from '@/services/interaction.service';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookmarkButton } from '@/components/shared/BookmarkButton';
import { ReviewCard } from '@/components/shared/ReviewCard';
import { ReviewForm } from '@/components/shared/ReviewForm';
import { ActivityTracker } from '@/components/shared/ActivityTracker';
import { ExternalLink, CheckCircle2, ShieldCheck, Star } from 'lucide-react';
import { auth } from '@/auth';
import { StructuredData } from '@/components/seo/StructuredData';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const toolService = new ToolService();
  try {
    const tool = await toolService.getToolBySlug(params.slug);
    return {
      title: `${tool.name} - Reviews, Pricing & Features`,
      description: tool.shortDescription,
      openGraph: {
        title: `${tool.name} | ToolHive`,
        description: tool.shortDescription,
        images: [tool.logo || '/og-image.png'],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${tool.name} | ToolHive`,
        description: tool.shortDescription,
        images: [tool.logo || '/og-image.png'],
      },
    };
  } catch {
    return { title: 'Tool Not Found' };
  }
}

export default async function ToolDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const toolService = new ToolService();
  const interactionService = new InteractionService();
  const session = await auth();

  let tool;
  try {
    tool = await toolService.getToolBySlug(params.slug);
  } catch (e) {
    notFound();
  }

  const [reviews, isBookmarked] = await Promise.all([
    interactionService.getReviews(tool._id.toString()),
    session?.user?.id
      ? interactionService.checkBookmark(session.user.id, tool._id.toString())
      : false,
  ]);

  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    operatingSystem: 'Any',
    applicationCategory: 'WebApplication',
    description: tool.shortDescription,
    url: tool.website || `https://toolhive.com/tools/${tool.slug}`,
    offers: {
      '@type': 'Offer',
      price: '0.00',
      priceCurrency: 'USD',
    },
    aggregateRating:
      tool.ratings?.count > 0
        ? {
            '@type': 'AggregateRating',
            ratingValue: tool.ratings.average || 0,
            ratingCount: tool.ratings.count || 0,
          }
        : undefined,
  };

  return (
    <div className="container mx-auto px-4 py-16 md:py-32 max-w-6xl">
      <StructuredData data={softwareSchema} />
      {session?.user && (
        <ActivityTracker targetId={tool._id.toString()} targetType="Tool" action="VIEW" />
      )}

      {/* Header Section */}
      <div className="flex flex-col md:flex-row gap-12 items-start mb-24">
        <div className="w-32 h-32 md:w-40 md:h-40 shrink-0 rounded-[2rem] bg-muted/50 flex items-center justify-center p-6 border border-border/50 shadow-soft">
          {tool.logo ? (
            <img
              src={tool.logo}
              alt={tool.name}
              className="w-full h-full object-contain drop-shadow-sm"
            />
          ) : (
            <span className="text-5xl font-bold text-primary">{tool.name.charAt(0)}</span>
          )}
        </div>

        <div className="flex-1 w-full">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <h1 className="text-5xl font-bold flex items-center gap-4 tracking-tight">
                {tool.name}
                {tool.verificationStatus === 'VERIFIED' && (
                  <ShieldCheck className="text-blue-500 h-8 w-8" />
                )}
              </h1>
              <p className="text-2xl text-muted-foreground mt-4 leading-relaxed max-w-2xl">
                {tool.shortDescription}
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <BookmarkButton
                targetId={tool._id.toString()}
                targetType="Tool"
                initialBookmarked={isBookmarked}
                bookmarkCount={tool.bookmarkCount}
                showCount
                className="bg-accent/50 h-12 rounded-xl"
              />
              <Button
                asChild
                size="lg"
                className="rounded-xl px-8 h-12 text-base font-semibold shadow-soft hover:shadow-floating transition-all"
              >
                <a href={tool.website} target="_blank" rel="noopener noreferrer">
                  Visit Website <ExternalLink className="ml-2 h-5 w-5" />
                </a>
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mt-8">
            <Badge variant="secondary" className="px-4 py-1.5 text-sm font-semibold rounded-lg">
              {tool.pricing}
            </Badge>
            <div className="flex items-center gap-2 text-sm font-bold text-yellow-500 bg-yellow-500/10 border border-yellow-500/20 px-4 py-1.5 rounded-lg">
              <Star className="h-4 w-4 fill-current" />
              {tool.ratings?.average?.toFixed(1) || '0.0'} ({tool.ratings?.count || 0} reviews)
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-16">
          <section>
            <h2 className="text-3xl font-bold mb-6 tracking-tight">About {tool.name}</h2>
            <div className="prose prose-invert prose-lg max-w-none text-muted-foreground leading-relaxed">
              <p>{tool.description}</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Key Features</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tool.features?.map((feature: string, idx: number) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-4 rounded-xl border border-border/50 bg-accent/20"
                >
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Reviews Section */}
          <section id="reviews">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">User Reviews</h2>
            </div>

            {session?.user ? (
              <div className="mb-8">
                <ReviewForm targetId={tool._id.toString()} targetType="Tool" />
              </div>
            ) : (
              <div className="mb-8 p-6 bg-accent/30 rounded-xl border border-border/50 text-center">
                <p className="text-muted-foreground mb-4">
                  You must be logged in to leave a review.
                </p>
                <Button variant="outline">Sign In</Button>
              </div>
            )}

            <div className="space-y-4">
              {reviews.length > 0 ? (
                reviews.map((review: any) => (
                  <ReviewCard key={review._id.toString()} review={review} />
                ))
              ) : (
                <p className="text-muted-foreground text-center py-8 border rounded-xl border-dashed">
                  No reviews yet. Be the first to review {tool.name}!
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-semibold mb-4">Information</h3>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-muted-foreground mb-1">Tags</dt>
                <dd className="flex flex-wrap gap-2">
                  {tool.tags?.map((tag: string) => (
                    <span key={tag} className="bg-accent px-2 py-1 rounded text-xs">
                      {tag}
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground mb-1">Integrations</dt>
                <dd className="flex flex-wrap gap-2">
                  {tool.integrations?.map((i: string) => (
                    <span key={i} className="bg-accent px-2 py-1 rounded text-xs">
                      {i}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
