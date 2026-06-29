'use client';

import * as React from 'react';
import { StackBuilderForm } from '@/components/ai/StackBuilderForm';
import { StackRecommendation, StackResult } from '@/components/ai/StackRecommendation';

export default function StackBuilderPage() {
  const [result, setResult] = React.useState<StackResult | null>(null);

  return (
    <section className="max-w-5xl mx-auto py-8">
      <h1 className="text-3xl font-bold text-center mb-8">AI Stack Builder</h1>

      <StackBuilderForm onResult={(data) => setResult(data)} />

      {result && (
        <div className="mt-12">
          <StackRecommendation data={result} />
        </div>
      )}
    </section>
  );
}
