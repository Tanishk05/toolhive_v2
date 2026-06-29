import { CompatibilityGraph } from '@/components/ai/CompatibilityGraph';

export default function CompatibilityGraphPage() {
  return (
    <div className="max-w-6xl mx-auto py-8 h-[calc(100vh-100px)] flex flex-col">
      <h1 className="text-3xl font-bold mb-4">AI Compatibility Graph</h1>
      <p className="text-muted-foreground mb-4">
        Explore relationships, integrations, and alternatives across the AI ecosystem.
      </p>
      <div className="flex-1">
        <CompatibilityGraph />
      </div>
    </div>
  );
}
