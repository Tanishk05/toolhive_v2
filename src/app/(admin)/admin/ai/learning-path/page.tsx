import { LearningPath } from '@/components/ai/LearningPath';

export default function LearningPathPage() {
  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-4">AI Learning Path Generator</h1>
      <p className="text-muted-foreground mb-8">
        Get a personalized 30-day curriculum tailored to your role, skill level, and goals.
      </p>
      <LearningPath />
    </div>
  );
}
