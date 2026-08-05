import React from 'react';
import { Metadata } from 'next';
import { WorkflowWizard } from '@/components/studio/workflow-generator/WorkflowWizard';
import { StudioHeader } from '@/components/studio/StudioHeader';

export const metadata: Metadata = {
  title: 'Workflow Generator | ToolHive Studio',
  description: 'Map out complex automated workflows and discover tools to execute them.',
};

export default function WorkflowGeneratorPage() {
  return (
    <div className="flex-1 min-h-0 w-full flex flex-col bg-background custom-scrollbar overflow-y-auto">
      <StudioHeader
        projectName="Workflow Generator"
        breadcrumbs={[{ label: 'Studio', href: '/studio' }, { label: 'Workflow Generator' }]}
      />
      <div className="flex-1 py-12">
        <WorkflowWizard />
      </div>
    </div>
  );
}
