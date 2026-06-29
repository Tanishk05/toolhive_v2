import { BusinessAuditForm } from '@/components/ai/BusinessAuditForm';

export default function BusinessAuditPage() {
  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-4">Enterprise AI Business Audit</h1>
      <p className="text-muted-foreground mb-8">
        Describe your team's workflow to uncover automation opportunities, identify manual tasks,
        and generate an implementation roadmap.
      </p>
      <BusinessAuditForm />
    </div>
  );
}
