import * as React from 'react';
import Link from 'next/link';
import { Layers, Heart, Wrench, GitMerge } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { cn } from '@/utils';

interface CollectionCardProps {
  collection: any;
  className?: string;
}

export function CollectionCard({ collection, className }: CollectionCardProps) {
  return (
    <Card
      className={cn(
        'group relative overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/50',
        className
      )}
    >
      <Link href={`/collections/${collection.slug}`} className="flex h-full flex-col">
        <div className="absolute top-0 right-0 h-32 w-32 -translate-y-8 translate-x-8 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 blur-3xl transition-opacity group-hover:opacity-100 opacity-50" />

        <CardHeader className="relative pb-4">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Layers className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl group-hover:text-primary transition-colors">
            {collection.name}
          </CardTitle>
          <CardDescription className="line-clamp-2 mt-2">{collection.description}</CardDescription>
        </CardHeader>

        <CardContent className="relative flex-grow pb-4">
          <div className="flex gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Wrench className="h-4 w-4" />
              <span>{collection.tools?.length || 0} Tools</span>
            </div>
            <div className="flex items-center gap-1">
              <GitMerge className="h-4 w-4" />
              <span>{collection.workflows?.length || 0} Workflows</span>
            </div>
          </div>
        </CardContent>

        <CardFooter className="relative border-t border-border/50 bg-accent/30 pt-4 flex justify-between items-center text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            {collection.ownerId?.image ? (
              <img
                src={collection.ownerId.image}
                alt={collection.ownerId.name}
                className="h-6 w-6 rounded-full"
              />
            ) : (
              <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                {collection.ownerId?.name?.[0] || 'A'}
              </div>
            )}
            <span className="truncate max-w-[120px]">{collection.ownerId?.name || 'Curator'}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground group-hover:text-pink-500 transition-colors">
            <Heart className="h-4 w-4" />
            <span>{collection.likeCount || 0}</span>
          </div>
        </CardFooter>
      </Link>
    </Card>
  );
}
