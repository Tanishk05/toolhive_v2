import React from 'react';
import { Metadata } from 'next';
import { MigrationWizard } from '@/components/studio/migration-planner/MigrationWizard';
import { StudioHeader } from '@/components/studio/StudioHeader';

export const metadata: Metadata = {
  title: 'Migration Planner | ToolHive Studio',
  description: 'Plan zero-downtime migrations between software vendors with step-by-step roadmaps.',
};

export default function MigrationPlannerPage() {
  return (
    <div className="flex-1 min-h-0 w-full flex flex-col bg-background custom-scrollbar overflow-y-auto">
      <StudioHeader
        projectName="Migration Planner"
        breadcrumbs={[{ label: 'Studio', href: '/studio' }, { label: 'Migration Planner' }]}
      />
      <div className="flex-1 py-12">
        <MigrationWizard />
      </div>
    </div>
  );
}
