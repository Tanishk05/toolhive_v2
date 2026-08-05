'use client';

import React from 'react';
import Link from 'next/link';
import { FileText, ExternalLink, MessageSquare, Quote, Calendar, BookmarkPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';

interface ResearchPaperCardProps {
  paper: any; // We will pass serialized IResearchPaper here
}

export function ResearchPaperCard({ paper }: ResearchPaperCardProps) {
  // Truncate abstract for the card view
  const abstractPreview =
    paper.abstract?.length > 280 ? paper.abstract.substring(0, 280) + '...' : paper.abstract;

  return (
    <article className="group bg-card border border-border/50 rounded-2xl p-6 transition-all hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 relative">
      <div className="flex flex-col gap-4">
        {/* Header: Title and Badges */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {paper.status === 'FEATURED' && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-xs font-bold uppercase tracking-wider">
                  Featured
                </span>
              )}
              {paper.conference && (
                <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                  {paper.conference}
                </span>
              )}
              {paper.arxivId && (
                <span className="px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground text-xs font-bold uppercase tracking-wider">
                  arXiv:{paper.arxivId}
                </span>
              )}
            </div>
            <a href={paper.paperUrl} target="_blank" rel="noreferrer">
              <h2 className="text-xl md:text-2xl font-bold text-foreground group-hover:text-primary transition-colors leading-tight">
                {paper.title}
              </h2>
            </a>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 text-muted-foreground hover:text-foreground"
          >
            <BookmarkPlus className="w-5 h-5" />
          </Button>
        </div>

        {/* Meta: Authors and Date */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <FileText className="w-4 h-4" />
            <span className="font-medium line-clamp-1 max-w-[300px]">
              {paper.authors?.join(', ') || 'Unknown Authors'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            <span>
              {paper.publishedAt
                ? formatDistanceToNow(new Date(paper.publishedAt), { addSuffix: true })
                : 'Recent'}
            </span>
          </div>
        </div>

        {/* Abstract */}
        <p className="text-muted-foreground leading-relaxed">{abstractPreview}</p>

        {/* Topics/Categories */}
        {paper.categories && paper.categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {paper.categories.slice(0, 4).map((topic: string, i: number) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full bg-secondary/50 text-secondary-foreground text-xs font-medium"
              >
                {topic}
              </span>
            ))}
            {paper.categories.length > 4 && (
              <span className="px-3 py-1 rounded-full bg-secondary/30 text-muted-foreground text-xs font-medium">
                +{paper.categories.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 mt-2 border-t border-border/50">
          <div className="flex items-center gap-4 text-sm text-muted-foreground font-medium">
            <div className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer">
              <Quote className="w-4 h-4" />
              <span>{paper.citationCount || 0} Citations</span>
            </div>
            <div className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer">
              <MessageSquare className="w-4 h-4" />
              <span>Discuss</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {paper.codeUrl && (
              <a href={paper.codeUrl} target="_blank" rel="noreferrer">
                <Button variant="outline" size="sm" className="h-8 gap-2">
                  <svg
                    role="img"
                    viewBox="0 0 24 24"
                    className="w-4 h-4 fill-current"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <title>GitHub</title>
                    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                  </svg>{' '}
                  Code
                </Button>
              </a>
            )}
            <a href={paper.paperUrl} target="_blank" rel="noreferrer">
              <Button
                size="sm"
                className="h-8 gap-2 bg-primary/10 text-primary hover:bg-primary/20"
              >
                PDF <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
