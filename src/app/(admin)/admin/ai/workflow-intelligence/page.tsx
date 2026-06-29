import { WorkflowRanker } from '@/components/ai/WorkflowRanker';

export default function WorkflowIntelligencePage() {
  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-4">AI Workflow Intelligence</h1>
      <p className="text-muted-foreground mb-8">
        Enter your goal to see a dynamic ranking of workflows analyzed by speed, cost, quality, and
        complexity.
      </p>
      <WorkflowRanker />
    </div>
  );
}
