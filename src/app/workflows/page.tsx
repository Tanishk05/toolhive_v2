import * as React from 'react';
import { WorkflowService } from '@/services/workflow.service';
import { WorkflowCard } from '@/components/shared/WorkflowCard';
import { FilterSidebar } from '@/components/shared/FilterSidebar';

export const metadata = {
  title: 'AI Workflows & Automations',
  description: 'Step-by-step AI workflows to automate your tasks and save time.',
};

export default async function WorkflowsDirectoryPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const workflowService = new WorkflowService();

  const selectedDifficulty = searchParams.difficulty
    ? (searchParams.difficulty as string).split(',')
    : [];

  const query: any = {};
  if (selectedDifficulty.length > 0) query.difficulty = { $in: selectedDifficulty };

  const workflows = await workflowService.getWorkflows(query);

  const filterGroups = [
    {
      id: 'difficulty',
      title: 'Difficulty',
      options: [
        { label: 'Beginner', value: 'BEGINNER' },
        { label: 'Intermediate', value: 'INTERMEDIATE' },
        { label: 'Advanced', value: 'ADVANCED' },
      ],
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      <div className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-4">AI Workflows</h1>
        <p className="text-xl text-muted-foreground max-w-2xl">
          Pre-built automation pipelines using the best AI tools. Save hours of manual work with
          step-by-step guides.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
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

        <main className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <p className="text-muted-foreground">Showing {workflows.length} workflows</p>
          </div>

          {workflows.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {workflows.map((workflow: any) => (
                <WorkflowCard key={workflow._id.toString()} workflow={workflow} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center border rounded-xl border-dashed">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <span className="text-2xl">🔀</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">No workflows found</h3>
              <p className="text-muted-foreground max-w-md">
                Try adjusting your filters to discover more workflows.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
