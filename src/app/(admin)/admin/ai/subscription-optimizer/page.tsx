import { SubscriptionOptimizer } from '@/components/ai/SubscriptionOptimizer';

export default function SubscriptionOptimizerPage() {
  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-4">AI Subscription Optimizer</h1>
      <p className="text-muted-foreground mb-8">
        Discover redundant subscriptions, find alternatives, and save money on your AI stack.
      </p>
      <SubscriptionOptimizer />
    </div>
  );
}
