'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { sanitizeHtml } from '@/lib/security/xss';

export const SubscriptionOptimizer = () => {
  const [subscriptions, setSubscriptions] = React.useState<string>('');
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/ai/subscription-optimizer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriptions: subscriptions.split(',').map((s) => s.trim()) }),
      });
      const data = await res.json();
      setResult(data.result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Enter your active subscriptions</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex gap-4">
            <Input
              value={subscriptions}
              onChange={(e) => setSubscriptions(e.target.value)}
              placeholder="e.g. ChatGPT Plus, Claude Pro, Jasper, Notion AI"
              className="flex-1"
            />
            <Button disabled={loading || !subscriptions}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Optimize Stack
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Optimization Report</CardTitle>
          </CardHeader>
          <CardContent className="prose dark:prose-invert max-w-none">
            <div
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(result.replace(/\n/g, '<br/>')) }}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};
