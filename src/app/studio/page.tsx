import React from 'react';
import Link from 'next/link';
import { Layers, Workflow, GitMerge, Activity, ArrowRight, Clock, Plus } from 'lucide-react';
import { GlassCard } from '@/components/shared/cards';

export default function StudioDashboard() {
  const APPS = [
    {
      name: 'AI Stack Builder',
      description:
        'Generate a complete, production-ready AI software architecture tailored to your business needs.',
      href: '/studio/ai-stack-builder',
      icon: Layers,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      status: 'Stable',
    },
    {
      name: 'Tech Stack Architect',
      description: 'Design modern web and mobile tech stacks with automated dependency resolution.',
      href: '#',
      icon: Activity,
      color: 'text-green-500',
      bg: 'bg-green-500/10',
      status: 'Coming Soon',
    },
    {
      name: 'Workflow Generator',
      description:
        'Map out complex automated workflows and discover the perfect tools to execute them.',
      href: '/studio/workflow-generator',
      icon: Workflow,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      status: 'Stable',
    },
    {
      name: 'Migration Planner',
      description:
        'Plan zero-downtime migrations between software vendors with step-by-step roadmaps.',
      href: '/studio/migration-planner',
      icon: GitMerge,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
      status: 'Stable',
    },
  ];

  return (
    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-16 w-full">
      <div className="max-w-6xl mx-auto space-y-16 pb-32">
        {/* Hero Welcome */}
        <section>
          <h1 className="text-4xl font-bold tracking-tight mb-4">Welcome to ToolHive Studio</h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Build, plan, and optimize your software ecosystem using our native AI-powered
            applications.
          </p>
        </section>

        {/* Applications Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Applications</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {APPS.map((app) => (
              <Link key={app.name} href={app.href}>
                <GlassCard
                  className={`h-full group transition-all p-8 hover:-translate-y-1 ${app.status === 'Stable' ? 'hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5' : 'opacity-70 cursor-not-allowed'}`}
                >
                  <div className="flex items-start justify-between mb-6">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${app.bg} ${app.color}`}
                    >
                      <app.icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${app.status === 'Stable' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-3">{app.name}</h3>
                  <p className="text-muted-foreground leading-relaxed mb-8">{app.description}</p>
                  <div className="mt-auto flex items-center text-sm font-semibold text-primary group-hover:gap-2 transition-all">
                    {app.status === 'Stable' ? (
                      <>
                        Launch Application <ArrowRight className="w-4 h-4 ml-1" />
                      </>
                    ) : (
                      <span className="text-muted-foreground">In Development</span>
                    )}
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        </section>

        {/* Recent Projects */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Recent Projects</h2>
          </div>
          <div className="border border-dashed border-border rounded-2xl p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
              <Clock className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No recent projects</h3>
            <p className="text-muted-foreground max-w-sm mb-6">
              You haven't generated any architectures or workflows yet. Launch an application to get
              started.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
