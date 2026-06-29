import * as React from 'react';
import { notFound } from 'next/navigation';
import { WorkflowService } from '@/services/workflow.service';
import { InteractionService } from '@/services/interaction.service';
import { Badge } from '@/components/ui/badge';
import { BookmarkButton } from '@/components/shared/BookmarkButton';
import { ReviewCard } from '@/components/shared/ReviewCard';
import { ReviewForm } from '@/components/shared/ReviewForm';
import { ActivityTracker } from '@/components/shared/ActivityTracker';
import { Clock, TrendingUp, Target, GitMerge } from 'lucide-react';
import { auth } from '@/auth';
import Link from 'next/link';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const workflowService = new WorkflowService();
  try {
    const workflow = await workflowService.getWorkflowBySlug(params.slug);
    return {
      title: `${workflow.title} - AI Workflow`,
      description: workflow.description,
      openGraph: {
        title: `${workflow.title} - AI Workflow`,
        description: workflow.description,
        images: ['/og-image.png'],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${workflow.title} - AI Workflow`,
        description: workflow.description,
        images: ['/og-image.png'],
      },
    };
  } catch {
    return { title: 'Workflow Not Found' };
  }
}

export default async function WorkflowDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const workflowService = new WorkflowService();
  const interactionService = new InteractionService();
  const session = await auth();

  let workflow;
  try {
    workflow = await workflowService.getWorkflowBySlug(params.slug);
  } catch (e) {
    notFound();
  }

  const [reviews, isBookmarked] = await Promise.all([
    interactionService.getReviews(workflow._id.toString()),
    session?.user?.id
      ? interactionService.checkBookmark(session.user.id, workflow._id.toString())
      : false,
  ]);

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      {session?.user && (
        <ActivityTracker targetId={workflow._id.toString()} targetType="Workflow" action="VIEW" />
      )}
      <div className="mb-12">
        <div className="flex items-center gap-2 mb-4 text-primary">
          <GitMerge className="h-5 w-5" />
          <span className="font-semibold uppercase tracking-wider text-sm">Automated Workflow</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">{workflow.title}</h1>
            <p className="text-xl text-muted-foreground">{workflow.description}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <BookmarkButton
              targetId={workflow._id.toString()}
              targetType="Workflow"
              initialBookmarked={isBookmarked}
              bookmarkCount={workflow.bookmarkCount}
              showCount
              className="bg-accent/50"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 mt-8 p-6 bg-accent/20 border border-border/50 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Difficulty</p>
              <p className="font-medium">{workflow.difficulty}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-500/10 rounded-lg text-green-500">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Time Saved</p>
              <p className="font-medium">{workflow.timeSaved || 'N/A'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Est. ROI</p>
              <p className="font-medium">{workflow.estimatedROI || 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="text-2xl font-bold mb-6">Step-by-step Guide</h2>
            <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
              {workflow.steps?.map((step: any, index: number) => (
                <div
                  key={index}
                  className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
                >
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-primary text-primary-foreground font-bold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow">
                    {index + 1}
                  </div>
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-6 rounded-2xl bg-card border border-border shadow-sm">
                    <h3 className="font-bold text-lg mb-2">{step.title}</h3>
                    <p className="text-muted-foreground mb-4">{step.description}</p>
                    {step.toolsUsed?.length > 0 && (
                      <div className="pt-4 border-t border-border/50">
                        <p className="text-xs text-muted-foreground mb-2">Tools required:</p>
                        <div className="flex flex-wrap gap-2">
                          {step.toolsUsed.map((tool: any) => (
                            <Link
                              key={tool._id}
                              href={`/tools/${tool.slug}`}
                              className="flex items-center gap-2 bg-accent px-2 py-1 rounded-lg text-sm hover:bg-primary/20 transition-colors"
                            >
                              {tool.logo && (
                                <img
                                  src={tool.logo}
                                  alt={tool.name}
                                  className="w-4 h-4 rounded-full"
                                />
                              )}
                              <span>{tool.name}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="reviews">
            <h2 className="text-2xl font-bold mb-6">Reviews & Results</h2>
            {session?.user ? (
              <div className="mb-8">
                <ReviewForm targetId={workflow._id.toString()} targetType="Workflow" />
              </div>
            ) : (
              <div className="mb-8 p-6 bg-accent/30 rounded-xl border border-border/50 text-center">
                <p className="text-muted-foreground">
                  Log in to share your experience with this workflow.
                </p>
              </div>
            )}

            <div className="space-y-4">
              {reviews.length > 0 ? (
                reviews.map((review: any) => (
                  <ReviewCard key={review._id.toString()} review={review} />
                ))
              ) : (
                <p className="text-muted-foreground text-center py-8 border rounded-xl border-dashed">
                  No reviews yet. Try this workflow and share your results!
                </p>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-semibold mb-4">Author</h3>
            <div className="flex items-center gap-3">
              {workflow.authorId?.image ? (
                <img
                  src={workflow.authorId.image}
                  alt={workflow.authorId.name}
                  className="h-12 w-12 rounded-full"
                />
              ) : (
                <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg">
                  {workflow.authorId?.name?.[0] || 'A'}
                </div>
              )}
              <div>
                <p className="font-medium">{workflow.authorId?.name || 'Community Member'}</p>
                <p className="text-sm text-muted-foreground">
                  {workflow.authorId?.role || 'Creator'}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-semibold mb-4">Use Cases</h3>
            <div className="flex flex-wrap gap-2">
              {workflow.useCases?.map((useCase: string) => (
                <Badge key={useCase} variant="secondary">
                  {useCase}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
