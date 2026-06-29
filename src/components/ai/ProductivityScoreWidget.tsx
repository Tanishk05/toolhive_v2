'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, TrendingUp } from 'lucide-react';

export const ProductivityScoreWidget = () => {
  const [score, setScore] = React.useState<number | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch('/api/ai/productivity-score')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setScore(data.score);
        setLoading(false);
      });
  }, []);

  return (
    <Card className="flex flex-col h-full bg-primary/5 border-primary/20">
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground flex justify-between">
          <span>AI Productivity Score</span>
          <TrendingUp className="h-4 w-4 text-primary" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm">Calculating...</span>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-4xl font-bold tracking-tight text-primary">{score}</div>
            <p className="text-xs text-muted-foreground">
              Based on workflow adoption, redundant subscriptions, and learning path progress.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
