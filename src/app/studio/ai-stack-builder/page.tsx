import React from 'react';
import { Metadata } from 'next';
import { StackWizardForm } from '@/components/stack-builder/StackWizardForm';

import { StudioHeader } from '@/components/studio/StudioHeader';

export const metadata: Metadata = {
  title: 'AI Stack Builder | ToolHive Originals',
  description:
    'Generate a complete, production-ready AI software architecture based on your business constraints and technical expertise.',
};

export default function StackBuilderPage() {
  return (
    <div className="flex-1 min-h-0 w-full flex flex-col">
      <StudioHeader
        projectName="AI Stack Builder"
        breadcrumbs={[{ label: 'Studio', href: '/studio' }, { label: 'Apps' }]}
      />
      <StackWizardForm />
    </div>
  );
}
