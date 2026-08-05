import React from 'react';
import { notFound } from 'next/navigation';
import { MigrationPlan } from '@/models/MigrationPlan';
import { connectToDatabase } from '@/lib/db/mongoose';
import { StudioHeader } from '@/components/studio/StudioHeader';
import { GitMerge, Clock, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default async function MigrationResultPage({ params }: { params: { id: string } }) {
  await connectToDatabase();
  const plan = await MigrationPlan.findById(params.id).lean();

  if (!plan) {
    notFound();
  }

  const typedPlan = plan as any;

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col bg-background custom-scrollbar overflow-y-auto">
      <StudioHeader
        projectName={typedPlan.title || 'Migration Plan Result'}
        breadcrumbs={[
          { label: 'Studio', href: '/studio' },
          { label: 'Migration Planner', href: '/studio/migration-planner' },
          { label: 'Result' },
        ]}
      />

      <div className="max-w-4xl mx-auto w-full p-8 space-y-12 pb-32">
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-500 text-sm font-bold">
            <GitMerge size={16} /> Roadmap Generated
          </div>
          <h1 className="text-4xl font-black">{typedPlan.title}</h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            {typedPlan.executiveSummary}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-border/50 bg-card flex flex-col items-center text-center">
            <Clock className="w-8 h-8 text-orange-500 mb-4" />
            <h3 className="font-bold mb-1">Estimated Timeline</h3>
            <p className="text-2xl font-black">{typedPlan.estimatedTotalTime}</p>
          </div>
          <div className="p-6 rounded-2xl border border-red-500/20 bg-red-500/5 flex flex-col items-center text-center">
            <ShieldAlert className="w-8 h-8 text-red-500 mb-4" />
            <h3 className="font-bold mb-1 text-red-500">Critical Risks</h3>
            <div className="text-sm font-medium text-red-400 mt-2 space-y-1">
              {typedPlan.criticalRisks?.map((risk: string, i: number) => (
                <div key={i}>{risk}</div>
              ))}
            </div>
          </div>
        </div>

        <section className="space-y-8 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
          <h2 className="text-2xl font-bold text-center mb-10">Phased Execution Plan</h2>

          {typedPlan.phases?.map((phase: any, index: number) => (
            <div
              key={index}
              className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
            >
              {/* Icon */}
              <div className="flex items-center justify-center w-12 h-12 rounded-full border-[4px] border-background bg-orange-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 font-black">
                {phase.phase}
              </div>

              {/* Card */}
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-6 rounded-2xl bg-card border border-border/50 shadow-sm transition-all hover:shadow-md hover:border-orange-500/50">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-bold">{phase.title}</h3>
                  <span className="text-xs font-bold text-orange-500 bg-orange-500/10 px-2 py-1 rounded-full">
                    {phase.duration}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm mb-4">{phase.description}</p>

                <div className="space-y-2">
                  {phase.tasks?.map((task: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                      <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                      <span>{task}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
