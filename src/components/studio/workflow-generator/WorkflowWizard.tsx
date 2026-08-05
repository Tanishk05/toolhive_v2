'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Workflow, ArrowRight, Zap, Target, Sliders } from 'lucide-react';
import { toast } from 'sonner';

export function WorkflowWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);

  const [inputs, setInputs] = useState({
    goal: 'Automate customer onboarding',
    trigger: 'New user signup (Stripe/Clerk)',
    complexity: 'Standard (3-5 steps)',
  });

  const handleNext = () => setStep((s) => s + 1);
  const handlePrev = () => setStep((s) => Math.max(1, s - 1));

  const handleGenerate = async () => {
    setIsGenerating(true);
    const generationToast = toast.loading('Wiring up your automation...');
    try {
      const res = await fetch('/api/originals/workflow/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate');
      }
      toast.success('Workflow ready!', { id: generationToast });
      window.dispatchEvent(new Event('toolhive:refresh-usage'));
      router.push(`/studio/workflow-generator/result/${data.resultId}`);
    } catch (error: any) {
      toast.error(error.message, { id: generationToast });
    } finally {
      setIsGenerating(false);
    }
  };

  const steps = [
    {
      title: 'Workflow Goal',
      description: 'What do you want to automate?',
      icon: Target,
      content: (
        <div className="space-y-6">
          <div>
            <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 block">
              Primary Goal
            </label>
            <textarea
              value={inputs.goal}
              onChange={(e) => setInputs({ ...inputs, goal: e.target.value })}
              placeholder="e.g., When a user buys a product, add them to Mailchimp and send a Slack alert to the sales team."
              className="w-full h-32 p-4 rounded-xl border border-border/50 bg-card text-foreground focus:outline-none focus:border-primary resize-none"
            />
          </div>
        </div>
      ),
    },
    {
      title: 'Initial Trigger',
      description: 'How does it start?',
      icon: Zap,
      content: (
        <div className="space-y-6">
          <div>
            <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 block">
              Event Trigger
            </label>
            <input
              type="text"
              value={inputs.trigger}
              onChange={(e) => setInputs({ ...inputs, trigger: e.target.value })}
              className="w-full p-4 rounded-xl border border-border/50 bg-card text-foreground focus:outline-none focus:border-primary"
              placeholder="e.g., Webhook, GitHub Push, Stripe Payment"
            />
          </div>
        </div>
      ),
    },
    {
      title: 'Complexity',
      description: 'How deep should we go?',
      icon: Sliders,
      content: (
        <div className="space-y-6">
          <div>
            <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 block">
              Workflow Complexity
            </label>
            <div className="grid grid-cols-1 gap-4">
              {[
                'Simple (1-2 steps)',
                'Standard (3-5 steps)',
                'Advanced (Conditional logic, 6+ steps)',
              ].map((opt) => (
                <div
                  key={opt}
                  onClick={() => setInputs({ ...inputs, complexity: opt })}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${inputs.complexity === opt ? 'border-primary bg-primary/10 text-primary' : 'border-border/50 bg-card hover:border-primary/50'}`}
                >
                  <div className="font-semibold">{opt}</div>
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
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-500/10 text-purple-500 mb-6">
          <Workflow className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-4">Workflow Generator</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Describe your automation needs in plain English and watch AI build a visual automation
          pipeline ready for integration.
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
                className={`w-10 h-10 rounded-full flex items-center justify-center ${step === i + 1 ? 'bg-purple-500 text-white' : 'bg-muted text-muted-foreground'}`}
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
                  className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold bg-purple-500 text-white hover:bg-purple-600 transition-all shadow-md"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold bg-purple-500 text-white hover:bg-purple-600 transition-all shadow-lg hover:shadow-purple-500/20 hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {isGenerating ? 'Generating...' : 'Build Workflow'}{' '}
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
