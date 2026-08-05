'use client';

import React from 'react';
import Link from 'next/link';
import { Compass, TrendingUp } from 'lucide-react';

interface TopTopicsSidebarProps {
  topics: { _id: string; count: number }[];
}

export function TopTopicsSidebar({ topics }: TopTopicsSidebarProps) {
  if (!topics || topics.length === 0) return null;

  return (
    <div className="bg-card border border-border/50 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-6 text-foreground">
        <Compass className="w-5 h-5 text-primary" />
        <h3 className="font-bold text-lg">Trending Topics</h3>
      </div>

      <div className="flex flex-col gap-3">
        {topics.map((topic, i) => (
          <Link
            key={topic._id}
            href={`/research?topic=${encodeURIComponent(topic._id)}`}
            className="group flex items-center justify-between p-2 -mx-2 rounded-lg hover:bg-muted transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground text-sm font-medium w-4 text-center">
                {i + 1}
              </span>
              <span className="font-medium text-foreground group-hover:text-primary transition-colors capitalize">
                {topic._id}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground bg-background px-2 py-0.5 rounded-full border border-border/50">
                {topic.count}
              </span>
              {i < 3 && <TrendingUp className="w-3.5 h-3.5 text-green-500" />}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
