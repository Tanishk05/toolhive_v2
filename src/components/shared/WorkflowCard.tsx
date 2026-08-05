import * as React from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookmarkButton } from './BookmarkButton';
import { GitMerge, Clock, ArrowRight } from 'lucide-react';
import { cn } from '@/utils';

interface WorkflowCardProps {
  workflow: any;
  className?: string;
  bookmarked?: boolean;
}

export function WorkflowCard({ workflow, className, bookmarked = false }: WorkflowCardProps) {
  const diffColors = {
    BEGINNER: 'bg-green-500/10 text-green-500',
    INTERMEDIATE: 'bg-yellow-500/10 text-yellow-500',
    ADVANCED: 'bg-red-500/10 text-red-500',
  };

  return (
    <Card
      className={cn(
        'group relative flex h-full flex-col overflow-hidden transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5',
        className
      )}
    >
      <div className="absolute right-4 top-4 z-10">
        <BookmarkButton
          targetId={workflow._id.toString()}
          targetType="Workflow"
          initialBookmarked={bookmarked}
        />
      </div>

      <Link href={`/workflows/${workflow.slug}`} className="flex h-full flex-col">
        <CardHeader className="pb-4 pt-6">
          <div className="mb-2 flex items-center space-x-2">
            <GitMerge className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Workflow
            </span>
          </div>
          <CardTitle className="line-clamp-2 text-xl group-hover:text-primary transition-colors">
            {workflow.title}
          </CardTitle>
          <CardDescription className="line-clamp-2 mt-2">{workflow.description}</CardDescription>
        </CardHeader>

        <CardContent className="flex-grow">
          <div className="flex flex-wrap gap-2">
            <Badge
              variant="secondary"
              className={cn(
                'font-normal',
                diffColors[workflow.difficulty as keyof typeof diffColors]
              )}
            >
              {workflow.difficulty}
            </Badge>
            {workflow.timeSaved && (
              <Badge
                variant="outline"
                className="font-normal border-border/50 flex items-center gap-1"
              >
                <Clock className="h-3 w-3" />
                Saves {workflow.timeSaved}
              </Badge>
            )}
          </div>

          {workflow.useCases && workflow.useCases.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1">
              {workflow.useCases.slice(0, 2).map((useCase: string) => (
                <span
                  key={useCase}
                  className="text-xs text-muted-foreground bg-accent/50 px-2 py-1 rounded-md"
                >
                  {useCase}
                </span>
              ))}
              {workflow.useCases.length > 2 && (
                <span className="text-xs text-muted-foreground px-2 py-1">
                  +{workflow.useCases.length - 2} more
                </span>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="pt-4 border-t border-border/50 flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex flex-col">
            <span className="text-xs">Steps</span>
            <span className="font-medium text-foreground">{workflow.steps?.length || 0}</span>
          </div>
          <div className="flex items-center text-primary group-hover:translate-x-1 transition-transform">
            View Details <ArrowRight className="ml-1 h-4 w-4" />
          </div>
        </CardFooter>
      </Link>
    </Card>
  );
}
