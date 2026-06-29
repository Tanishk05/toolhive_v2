import { ConsultantChat } from '@/components/ai/ConsultantChat';

export default function ConsultantPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">AI Productivity Consultant</h1>
        <p className="text-muted-foreground mt-2">
          Tell me what you are trying to accomplish, and I will recommend the right stack, workflow,
          and implementation plan.
        </p>
      </div>

      <div className="flex-1">
        <ConsultantChat />
      </div>
    </div>
  );
}
