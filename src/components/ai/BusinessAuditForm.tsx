'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { sanitizeHtml } from '@/lib/security/xss';

export const BusinessAuditForm = () => {
  const [description, setDescription] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/ai/business-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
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
          <CardTitle>Describe your business workflows</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="E.g., We are a marketing agency of 15 people. We spend 10 hours a week writing copy, 5 hours on reporting, and 20 hours on client emails..."
            />
            <Button disabled={loading || !description.trim()}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Generate Audit Report
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>AI Audit Report</CardTitle>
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
