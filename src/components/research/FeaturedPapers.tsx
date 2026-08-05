'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface FeaturedPapersProps {
  papers: any[]; // Array of serialized IResearchPaper
}

export function FeaturedPapers({ papers }: FeaturedPapersProps) {
  if (!papers || papers.length === 0) return null;

  return (
    <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-6 text-amber-500">
        <Sparkles className="w-5 h-5" />
        <h3 className="font-bold text-lg">Editor's Picks</h3>
      </div>

      <div className="flex flex-col gap-5">
        {papers.map((paper) => (
          <Link key={paper._id} href={`/research/${paper.slug}`} className="group block">
            <h4 className="font-semibold text-foreground group-hover:text-amber-500 transition-colors leading-tight mb-2">
              {paper.title}
            </h4>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium truncate max-w-[150px]">
                {paper.authors?.[0]} {paper.authors?.length > 1 && 'et al.'}
              </span>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>
                  {paper.publishedAt ? formatDistanceToNow(new Date(paper.publishedAt)) : 'Recent'}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
