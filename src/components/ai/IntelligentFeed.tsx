'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export const IntelligentFeed = () => {
  const [feed, setFeed] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch('/api/ai/feed')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setFeed(data.items);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {feed.map((item, i) => (
        <Card key={i} className="hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.type}</CardDescription>
              </div>
              <div className="bg-primary/10 text-primary text-xs font-semibold px-2 py-1 rounded">
                Score: {item.score}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground/80">{item.explanation}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
