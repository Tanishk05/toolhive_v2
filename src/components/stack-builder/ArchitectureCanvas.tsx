'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArchitectureNode, StackState, AppType } from '@/lib/stack-builder/engine';
import {
  Rocket,
  BrainCircuit,
  Bot,
  LineChart,
  Stethoscope,
  ShoppingCart,
  Smartphone,
  LayoutGrid,
  MonitorSmartphone,
  Server,
  Database,
  Activity,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SelectionCard } from '@/components/studio/StudioUI';

const APP_TYPES: { id: AppType; icon: any; name: string; desc: string }[] = [
  { id: 'SaaS', icon: Rocket, name: 'AI SaaS', desc: 'Subscription product' },
  { id: 'Agent', icon: Bot, name: 'AI Agent', desc: 'Autonomous tasks' },
  { id: 'RAG', icon: BrainCircuit, name: 'RAG Tool', desc: 'Knowledge retrieval' },
  { id: 'Chatbot', icon: Activity, name: 'Chatbot', desc: 'Conversational UI' },
  { id: 'Analytics', icon: LineChart, name: 'Analytics', desc: 'Data processing' },
  { id: 'Healthcare', icon: Stethoscope, name: 'Healthcare', desc: 'Medical applications' },
  { id: 'Marketplace', icon: ShoppingCart, name: 'Marketplace', desc: 'Multi-sided platform' },
  { id: 'Mobile', icon: Smartphone, name: 'Mobile App', desc: 'iOS & Android' },
];

export function ArchitectureCanvas({
  state,
  nodes,
  onStateChange,
}: {
  state: StackState;
  nodes: ArchitectureNode[];
  onStateChange: (key: keyof StackState, value: any) => void;
}) {
  const handleAppTypeSelect = (type: AppType) => {
    onStateChange('appType', type);
    if (type === 'Healthcare') {
      if (!state.specialRequirements.includes('HIPAA')) {
        onStateChange('specialRequirements', [...state.specialRequirements, 'HIPAA']);
      }
    } else {
      onStateChange(
        'specialRequirements',
        state.specialRequirements.filter((r) => r !== 'HIPAA')
      );
    }
  };

  const getIconForCategory = (cat: string) => {
    switch (cat) {
      case 'Frontend':
        return <MonitorSmartphone className="w-5 h-5 text-blue-400" />;
      case 'Backend':
        return <Server className="w-5 h-5 text-green-400" />;
      case 'Database':
        return <Database className="w-5 h-5 text-purple-400" />;
      case 'AI':
        return <BrainCircuit className="w-5 h-5 text-primary" />;
      case 'Monitoring':
        return <ShieldCheck className="w-5 h-5 text-warning" />;
      default:
        return <LayoutGrid className="w-5 h-5 text-muted-foreground" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-surface-elevated overflow-y-auto no-scrollbar md:custom-scrollbar relative">
      {/* Dynamic Conversation Flow */}
      <div className="p-4 md:p-8 lg:p-12 space-y-8 md:space-y-12 lg:space-y-16 max-w-4xl mx-auto w-full pb-32 xl:pb-32 pb-40">
        {/* Question 1: What are you building? */}
        <div className="space-y-4 md:space-y-6">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground/90">
            What are you building?
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
            {APP_TYPES.map((app) => (
              <button
                key={app.id}
                onClick={() => handleAppTypeSelect(app.id)}
                className={`relative p-4 md:p-5 rounded-2xl border text-left transition-all group min-h-[130px] md:min-h-[150px] active:scale-[0.97] ${
                  state.appType === app.id
                    ? 'bg-primary/10 border-primary/50 shadow-[0_0_20px_rgba(var(--primary),0.1)] ring-1 ring-primary/50'
                    : 'bg-foreground/[0.02] border-foreground/10 hover:border-foreground/20 hover:bg-foreground/5'
                }`}
                aria-label={`Select ${app.name}`}
                aria-pressed={state.appType === app.id}
              >
                <div
                  className={`w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center mb-3 md:mb-4 transition-colors ${
                    state.appType === app.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-foreground/10 text-muted-foreground group-hover:text-foreground'
                  }`}
                >
                  <app.icon className="w-4.5 h-4.5 md:w-5 md:h-5" />
                </div>
                <h3
                  className={`font-semibold text-[13px] md:text-[14px] mb-1 ${state.appType === app.id ? 'text-primary' : 'text-foreground/90'}`}
                >
                  {app.name}
                </h3>
                <p className="text-[10px] md:text-[11px] text-muted-foreground/70">{app.desc}</p>

                {state.appType === app.id && (
                  <motion.div
                    layoutId="app-type-active"
                    className="absolute top-3 right-3 md:top-4 md:right-4 w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_rgba(var(--primary),0.8)]"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Follow-ups */}
        <AnimatePresence>
          {state.appType === 'Healthcare' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-4 md:space-y-6 overflow-hidden pt-4"
            >
              <h2 className="text-lg md:text-xl font-semibold tracking-tight text-foreground/90">
                Requires HIPAA compliance?
              </h2>
              <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                <SelectionCard
                  title="Yes, Strict HIPAA"
                  description="PHI Data handled"
                  value="HIPAA"
                  groupValue={state.specialRequirements.includes('HIPAA') ? 'HIPAA' : ''}
                  onChange={(v) =>
                    onStateChange('specialRequirements', [...state.specialRequirements, v])
                  }
                />
                <SelectionCard
                  title="No, General Wellness"
                  description="No PHI Data"
                  value="None"
                  groupValue={!state.specialRequirements.includes('HIPAA') ? 'None' : ''}
                  onChange={(v) =>
                    onStateChange(
                      'specialRequirements',
                      state.specialRequirements.filter((r) => r !== 'HIPAA')
                    )
                  }
                />
              </div>
            </motion.div>
          )}

          {state.appType && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-8 md:space-y-12 overflow-hidden pt-4 md:pt-8"
            >
              <div className="space-y-4 md:space-y-6">
                <h2 className="text-lg md:text-xl font-semibold tracking-tight text-foreground/90">
                  What is your team&apos;s expertise?
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                  <SelectionCard
                    title="Beginner"
                    description="Low code / No code"
                    value="Beginner"
                    groupValue={state.expertise}
                    onChange={(v) => onStateChange('expertise', v)}
                  />
                  <SelectionCard
                    title="Intermediate"
                    description="React / Node.js"
                    value="Intermediate"
                    groupValue={state.expertise}
                    onChange={(v) => onStateChange('expertise', v)}
                  />
                  <SelectionCard
                    title="Advanced"
                    description="K8s / Custom Infra"
                    value="Advanced"
                    groupValue={state.expertise}
                    onChange={(v) => onStateChange('expertise', v)}
                  />
                </div>
              </div>

              <div className="space-y-4 md:space-y-6">
                <h2 className="text-lg md:text-xl font-semibold tracking-tight text-foreground/90">
                  What is your monthly budget?
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                  <SelectionCard
                    title="Bootstrapped"
                    description="$0 - $100/mo"
                    value="Bootstrapped"
                    groupValue={state.budget}
                    onChange={(v) => onStateChange('budget', v)}
                  />
                  <SelectionCard
                    title="Moderate"
                    description="$100 - $1k/mo"
                    value="Moderate"
                    groupValue={state.budget}
                    onChange={(v) => onStateChange('budget', v)}
                  />
                  <SelectionCard
                    title="Enterprise"
                    description="$1k+/mo"
                    value="Enterprise"
                    groupValue={state.budget}
                    onChange={(v) => onStateChange('budget', v)}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Visual Architecture */}
        <AnimatePresence>
          {state.appType && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="pt-8 md:pt-16 border-t border-border space-y-6 md:space-y-8"
            >
              <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-foreground/90 flex items-center gap-3">
                <Sparkles className="w-5 h-5 md:w-6 md:h-6 text-primary" /> Live Architecture
              </h2>

              <div className="relative p-4 md:p-8 rounded-2xl md:rounded-3xl bg-foreground/[0.01] border border-border overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(var(--foreground-rgb),0.03)_1px,transparent_1px)] bg-[size:24px_24px] opacity-50" />

                <div className="relative z-10 flex flex-col md:flex-row flex-wrap gap-6 md:gap-x-12 md:gap-y-16 justify-center items-center min-h-[100px]">
                  <AnimatePresence mode="popLayout">
                    {nodes.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center text-muted-foreground/50 space-y-4"
                      >
                        <div className="w-12 h-12 rounded-full border-2 border-dashed border-foreground/20 animate-spin-slow flex items-center justify-center">
                          <Bot className="w-5 h-5 opacity-50" />
                        </div>
                        <span className="text-[12px] font-medium tracking-widest uppercase animate-pulse">
                          Architecting your stack...
                        </span>
                      </motion.div>
                    ) : (
                      nodes.map((node, i) => (
                        <motion.div
                          key={node.id}
                          layout
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                          className="relative flex flex-col items-center group"
                        >
                          {/* Connecting Line to previous node (purely visual layout hack) */}
                          {i > 0 && (
                            <div className="absolute top-1/2 -left-12 w-12 h-px bg-foreground/10 hidden md:block group-hover:bg-primary/50 transition-colors" />
                          )}

                          <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl md:rounded-2xl bg-surface-elevated border border-foreground/10 flex items-center justify-center shadow-xl group-hover:border-primary/50 group-hover:shadow-[0_0_30px_rgba(var(--primary),0.2)] transition-all z-10">
                            {getIconForCategory(node.category)}
                          </div>
                          <div className="mt-3 md:mt-4 text-center">
                            <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 block mb-1">
                              {node.category}
                            </span>
                            <span className="text-[12px] md:text-[13px] font-semibold text-foreground/90">
                              {node.name}
                            </span>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
