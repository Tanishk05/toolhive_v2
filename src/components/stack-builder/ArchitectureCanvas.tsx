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
    <div className="flex-1 flex flex-col h-full bg-[#0A0A0A] overflow-y-auto custom-scrollbar relative">
      {/* Dynamic Conversation Flow */}
      <div className="p-8 md:p-12 space-y-16 max-w-4xl mx-auto w-full pb-32">
        {/* Question 1: What are you building? */}
        <div className="space-y-6">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground/90">
            What are you building?
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {APP_TYPES.map((app) => (
              <button
                key={app.id}
                onClick={() => handleAppTypeSelect(app.id)}
                className={`relative p-5 rounded-2xl border text-left transition-all group ${
                  state.appType === app.id
                    ? 'bg-primary/10 border-primary/50 shadow-[0_0_20px_rgba(var(--primary),0.1)] ring-1 ring-primary/50'
                    : 'bg-white/[0.02] border-white/10 hover:border-white/20 hover:bg-white/5'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                    state.appType === app.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-white/10 text-muted-foreground group-hover:text-foreground'
                  }`}
                >
                  <app.icon className="w-5 h-5" />
                </div>
                <h3
                  className={`font-semibold text-[14px] mb-1 ${state.appType === app.id ? 'text-primary' : 'text-foreground/90'}`}
                >
                  {app.name}
                </h3>
                <p className="text-[11px] text-muted-foreground/70">{app.desc}</p>

                {state.appType === app.id && (
                  <motion.div
                    layoutId="app-type-active"
                    className="absolute top-4 right-4 w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_rgba(var(--primary),0.8)]"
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
              className="space-y-6 overflow-hidden pt-4"
            >
              <h2 className="text-xl font-semibold tracking-tight text-foreground/90">
                Requires HIPAA compliance?
              </h2>
              <div className="flex gap-4">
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
              className="space-y-12 overflow-hidden pt-8"
            >
              <div className="space-y-6">
                <h2 className="text-xl font-semibold tracking-tight text-foreground/90">
                  What is your team's expertise?
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

              <div className="space-y-6">
                <h2 className="text-xl font-semibold tracking-tight text-foreground/90">
                  What is your monthly budget?
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              className="pt-16 border-t border-white/5 space-y-8"
            >
              <h2 className="text-2xl font-semibold tracking-tight text-foreground/90 flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-primary" /> Live Architecture
              </h2>

              <div className="relative p-8 rounded-3xl bg-white/[0.01] border border-white/5 overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:24px_24px] opacity-50" />

                <div className="relative z-10 flex flex-wrap gap-x-12 gap-y-16 justify-center items-center min-h-[100px]">
                  <AnimatePresence mode="popLayout">
                    {nodes.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center text-muted-foreground/50 space-y-4"
                      >
                        <div className="w-12 h-12 rounded-full border-2 border-dashed border-white/20 animate-spin-slow flex items-center justify-center">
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
                            <div className="absolute top-1/2 -left-12 w-12 h-px bg-white/10 hidden md:block group-hover:bg-primary/50 transition-colors" />
                          )}

                          <div className="w-20 h-20 rounded-2xl bg-[#111] border border-white/10 flex items-center justify-center shadow-xl group-hover:border-primary/50 group-hover:shadow-[0_0_30px_rgba(var(--primary),0.2)] transition-all z-10">
                            {getIconForCategory(node.category)}
                          </div>
                          <div className="mt-4 text-center">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 block mb-1">
                              {node.category}
                            </span>
                            <span className="text-[13px] font-semibold text-foreground/90">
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
