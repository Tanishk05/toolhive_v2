'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface RecommendedTool {
  name: string;
  explanation: string;
}

interface RecommendedWorkflow {
  title: string;
}

export interface StackResult {
  recommendedTools: RecommendedTool[];
  recommendedWorkflows: RecommendedWorkflow[];
  estimatedMonthlyCost: number;
  expectedHoursSaved: number;
  learningDifficulty: 'easy' | 'moderate' | 'hard';
  implementationTime: number; // weeks
  alternativeStacks?: any[];
  raw?: string;
}

interface Props {
  data: StackResult;
}

export const StackRecommendation: React.FC<Props> = ({ data }) => {
  return (
    <div className="space-y-6 p-4 bg-card rounded-lg shadow-xl">
      <h2 className="text-2xl font-semibold text-primary">Your AI Stack Recommendation</h2>

      {/* Tools */}
      <section>
        <h3 className="text-xl font-medium mb-3">Tools</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {data.recommendedTools?.map((t, i) => (
            <Card key={i} className="border-primary/30">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2">
                  {t.name}
                  <Badge variant="secondary">Tool</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>{t.explanation}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Workflows */}
      <section>
        <h3 className="text-xl font-medium mb-3">Workflows</h3>
        <ul className="list-disc list-inside space-y-1">
          {data.recommendedWorkflows?.map((w, i) => (
            <li key={i}>
              <span className="font-medium">{w.title}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Summary metrics */}
      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Estimated Monthly Cost</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-lg font-bold">${data.estimatedMonthlyCost}</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expected Hours Saved</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-lg font-bold">{data.expectedHoursSaved} hrs</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Implementation Time</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-lg font-bold">{data.implementationTime} wk</span>
          </CardContent>
        </Card>
      </section>

      {data.alternativeStacks?.length ? (
        <section>
          <h3 className="text-xl font-medium mb-3">Alternative Stacks</h3>
          <ul className="list-disc list-inside space-y-1">
            {data.alternativeStacks.map((alt, i) => (
              <li key={i}>{JSON.stringify(alt)}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
};
