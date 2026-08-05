import React from 'react';
import { notFound } from 'next/navigation';
import { AutomationWorkflow } from '@/models/Workflow';
import { connectToDatabase } from '@/lib/db/mongoose';
import { StudioHeader } from '@/components/studio/StudioHeader';
import { Workflow as WorkflowIcon, Code, FileText } from 'lucide-react';
import { ReactFlowCanvas } from '@/components/studio/workflow-generator/ReactFlowCanvas';

export default async function WorkflowResultPage({ params }: { params: { id: string } }) {
  await connectToDatabase();
  const wf = await AutomationWorkflow.findById(params.id).lean();

  if (!wf) {
    notFound();
  }

  const typedWf = wf as any;

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col bg-background custom-scrollbar overflow-y-auto">
      <StudioHeader
        projectName={typedWf.title || 'Workflow Result'}
        breadcrumbs={[
          { label: 'Studio', href: '/studio' },
          { label: 'Generator', href: '/studio/workflow-generator' },
          { label: 'Result' },
        ]}
      />

      <div className="max-w-6xl mx-auto w-full p-8 space-y-12 pb-32">
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-500 text-sm font-bold">
            <WorkflowIcon size={16} /> Generated Automation
          </div>
          <h1 className="text-4xl font-black">{typedWf.title}</h1>
          <p className="text-xl text-muted-foreground">{typedWf.description}</p>
        </header>

        {/* React Flow Canvas */}
        <section>
          <ReactFlowCanvas nodes={typedWf.nodes || []} edges={typedWf.edges || []} />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <FileText className="w-6 h-6 text-purple-500" /> Execution Summary
            </h2>
            <div className="bg-card rounded-2xl p-6 border border-border/50">
              <p className="text-foreground leading-relaxed">
                {typedWf.summary || 'No summary provided.'}
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Code className="w-6 h-6 text-purple-500" /> YAML Configuration
            </h2>
            <div className="bg-[#0d1117] rounded-2xl p-6 border border-border/50 overflow-x-auto">
              <pre className="text-sm text-yellow-400 font-mono">
                {typedWf.yamlExport || '# YAML generation failed'}
              </pre>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
