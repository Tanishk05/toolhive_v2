'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, GitMerge, ArrowRight, CloudOff, Cloud, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';

export function MigrationWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);

  const [inputs, setInputs] = useState({
    sourceTech: 'Heroku (Postgres)',
    destinationTech: 'AWS (EKS, RDS)',
    dataVolume: '100GB - 1TB',
    downtimeTolerance: 'Zero Downtime',
    teamSize: 'Medium (10-50 engineers)',
  });

  const handleNext = () => setStep((s) => s + 1);
  const handlePrev = () => setStep((s) => Math.max(1, s - 1));

  const handleGenerate = async () => {
    setIsGenerating(true);
    const generationToast = toast.loading('Formulating migration roadmap...');
    try {
      const res = await fetch('/api/originals/migration/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate');
      }
      toast.success('Roadmap ready!', { id: generationToast });
      window.dispatchEvent(new Event('toolhive:refresh-usage'));
      router.push(`/studio/migration-planner/result/${data.resultId}`);
    } catch (error: any) {
      toast.error(error.message, { id: generationToast });
    } finally {
      setIsGenerating(false);
    }
  };

  const steps = [
    {
      title: 'Vector Map',
      description: 'Where are we moving?',
      icon: GitMerge,
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 block flex items-center gap-2">
                <CloudOff className="w-4 h-4 text-red-400" /> Source
              </label>
              <input
                type="text"
                value={inputs.sourceTech}
                onChange={(e) => setInputs({ ...inputs, sourceTech: e.target.value })}
                className="w-full p-4 rounded-xl border border-red-500/30 bg-red-500/5 text-foreground focus:outline-none focus:border-red-500/50"
              />
            </div>
            <div>
              <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 block flex items-center gap-2">
                <Cloud className="w-4 h-4 text-green-400" /> Destination
              </label>
              <input
                type="text"
                value={inputs.destinationTech}
                onChange={(e) => setInputs({ ...inputs, destinationTech: e.target.value })}
                className="w-full p-4 rounded-xl border border-green-500/30 bg-green-500/5 text-foreground focus:outline-none focus:border-green-500/50"
              />
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Risk Profile',
      description: 'Data & Downtime constraints',
      icon: ShieldAlert,
      content: (
        <div className="space-y-6">
          <div>
            <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 block">
              Data Volume
            </label>
            <select
              value={inputs.dataVolume}
              onChange={(e) => setInputs({ ...inputs, dataVolume: e.target.value })}
              className="w-full p-4 rounded-xl border border-border/50 bg-card text-foreground focus:outline-none focus:border-orange-500"
            >
              <option>{'< 10GB (Small)'}</option>
              <option>{'10GB - 100GB (Medium)'}</option>
              <option>{'100GB - 1TB (Large)'}</option>
              <option>{'> 1TB (Enterprise)'}</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 block">
              Downtime Tolerance
            </label>
            <div className="grid grid-cols-2 gap-4">
              {[
                'Zero Downtime',
                'Scheduled (Weekend/Night)',
                'Partial Degraded',
                'High Tolerance (Internal tool)',
              ].map((opt) => (
                <div
                  key={opt}
                  onClick={() => setInputs({ ...inputs, downtimeTolerance: opt })}
                  className={`p-4 rounded-xl border cursor-pointer transition-all text-sm font-semibold ${inputs.downtimeTolerance === opt ? 'border-orange-500 bg-orange-500/10 text-orange-500' : 'border-border/50 bg-card hover:border-orange-500/50'}`}
                >
                  {opt}
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-4xl mx-auto w-full p-6">
      <div className="mb-12 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-orange-500/10 text-orange-500 mb-6">
          <GitMerge className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-4">Migration Planner</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Input your source and destination infrastructure to generate a safe, phased roadmap for
          zero-downtime migrations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-4 space-y-2">
          {steps.map((s, i) => (
            <div
              key={s.title}
              className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${step === i + 1 ? 'bg-card border border-border/50 shadow-sm' : 'opacity-50 grayscale'}`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${step === i + 1 ? 'bg-orange-500 text-white' : 'bg-muted text-muted-foreground'}`}
              >
                {i + 1}
              </div>
              <div>
                <div className="font-bold">{s.title}</div>
                <div className="text-xs text-muted-foreground">{s.description}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="md:col-span-8">
          <div className="bg-card/40 backdrop-blur-md border border-border/50 rounded-[2rem] p-8 min-h-[400px] flex flex-col shadow-xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="flex-1"
              >
                {steps[step - 1].content}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between mt-12 pt-6 border-t border-border/50">
              <button
                onClick={handlePrev}
                disabled={step === 1 || isGenerating}
                className="px-6 py-3 rounded-xl font-semibold text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 transition-all"
              >
                Back
              </button>

              {step < steps.length ? (
                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold bg-orange-500 text-white hover:bg-orange-600 transition-all shadow-md"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold bg-orange-500 text-white hover:bg-orange-600 transition-all shadow-lg hover:shadow-orange-500/20 hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {isGenerating ? 'Analyzing...' : 'Generate Roadmap'}{' '}
                  <Sparkles className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
