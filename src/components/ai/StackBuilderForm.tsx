// src/components/ai/StackBuilderForm.tsx

'use client';

import * as React from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';

interface StackBuilderPayload {
  role: string;
  industry: string;
  teamSize: number;
  budget: number;
  goals: string[];
  experience: string;
  currentTools: string[];
  privacy: string;
  preferredModels: string[];
}

interface Props {
  onResult: (data: any) => void;
}

export const StackBuilderForm: React.FC<Props> = ({ onResult }) => {
  const [form, setForm] = React.useState<Partial<StackBuilderPayload>>({});
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Load saved state on mount
  React.useEffect(() => {
    const saved = localStorage.getItem('toolhive_stack_builder_draft');
    if (saved) {
      try {
        setForm(JSON.parse(saved));
      } catch (err) {
        console.error('Failed to parse autosave data', err);
      }
    }
  }, []);

  // Autosave to localStorage on form changes
  React.useEffect(() => {
    if (Object.keys(form).length > 0) {
      localStorage.setItem('toolhive_stack_builder_draft', JSON.stringify(form));
    }
  }, [form]);

  const handleChange = (field: keyof StackBuilderPayload, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/stack-builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'AI request failed');
      onResult(json.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-card rounded-lg shadow-lg">
      {/* Role */}
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="role">
          Role
        </label>
        <Input
          id="role"
          placeholder="e.g., Product Manager"
          required
          value={form.role || ''}
          onChange={(e) => handleChange('role', e.target.value)}
        />
      </div>
      {/* Industry */}
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="industry">
          Industry
        </label>
        <Input
          id="industry"
          placeholder="e.g., SaaS, Finance"
          required
          value={form.industry || ''}
          onChange={(e) => handleChange('industry', e.target.value)}
        />
      </div>
      {/* Team Size */}
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="teamSize">
          Team Size
        </label>
        <Input
          id="teamSize"
          type="number"
          min={1}
          required
          value={form.teamSize ?? ''}
          onChange={(e) => handleChange('teamSize', Number(e.target.value))}
        />
      </div>
      {/* Budget */}
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="budget">
          Monthly Budget (USD)
        </label>
        <Input
          id="budget"
          type="number"
          min={0}
          required
          value={form.budget ?? ''}
          onChange={(e) => handleChange('budget', Number(e.target.value))}
        />
      </div>
      {/* Experience */}
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="experience">
          Experience Level
        </label>
        <Select onValueChange={(v) => handleChange('experience', v)}>
          <SelectTrigger id="experience">
            <SelectValue placeholder="Select level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="beginner">Beginner</SelectItem>
            <SelectItem value="intermediate">Intermediate</SelectItem>
            <SelectItem value="expert">Expert</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {/* Privacy */}
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="privacy">
          Privacy Requirement
        </label>
        <Select onValueChange={(v) => handleChange('privacy', v)}>
          <SelectTrigger id="privacy">
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="high">High (GDPR, HIPAA)</SelectItem>
            <SelectItem value="standard">Standard</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {/* Preferred Models */}
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="preferredModels">
          Preferred LLM Models (comma separated)
        </label>
        <Input
          id="preferredModels"
          placeholder="e.g., gemini, claude"
          value={(form.preferredModels || []).join(', ')}
          onChange={(e) =>
            handleChange(
              'preferredModels',
              e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            )
          }
        />
      </div>
      {/* Current Tools */}
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="currentTools">
          Current Tools (comma separated)
        </label>
        <Input
          id="currentTools"
          placeholder="e.g., Notion, Slack"
          value={(form.currentTools || []).join(', ')}
          onChange={(e) =>
            handleChange(
              'currentTools',
              e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            )
          }
        />
      </div>
      {/* Goals */}
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="goals">
          Goals (one per line)
        </label>
        <Textarea
          id="goals"
          placeholder="e.g., Automate customer support\nImprove document drafting"
          rows={4}
          value={(form.goals || []).join('\n')}
          onChange={(e) =>
            handleChange(
              'goals',
              e.target.value
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean)
            )
          }
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        {loading ? 'Generating…' : 'Generate Stack'}
      </Button>
    </form>
  );
};
