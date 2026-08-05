'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function NewToolPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      tagline: formData.get('tagline'),
      url: formData.get('url'),
      description: formData.get('description'),
      category: formData.get('category'),
    };

    try {
      const res = await fetch('/api/tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error('Failed to create tool');
      toast.success('Tool created successfully!');
      router.push('/dashboard');
    } catch (error) {
      toast.error('Failed to create tool');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-6 text-foreground">Submit a New Tool</h1>
      <form
        onSubmit={handleSubmit}
        className="space-y-6 bg-card border border-border p-6 rounded-xl"
      >
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1">
            Tool Name
          </label>
          <input
            required
            type="text"
            id="name"
            name="name"
            className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
            placeholder="e.g. Next.js"
          />
        </div>

        <div>
          <label htmlFor="tagline" className="block text-sm font-medium text-foreground mb-1">
            Tagline
          </label>
          <input
            required
            type="text"
            id="tagline"
            name="tagline"
            className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
            placeholder="The React Framework for the Web"
          />
        </div>

        <div>
          <label htmlFor="url" className="block text-sm font-medium text-foreground mb-1">
            Website URL
          </label>
          <input
            required
            type="url"
            id="url"
            name="url"
            className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
            placeholder="https://..."
          />
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-foreground mb-1">
            Category
          </label>
          <select
            required
            id="category"
            name="category"
            className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
          >
            <option value="development">Development</option>
            <option value="design">Design</option>
            <option value="productivity">Productivity</option>
          </select>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-foreground mb-1">
            Description
          </label>
          <textarea
            required
            id="description"
            name="description"
            rows={4}
            className="w-full p-3 rounded-lg border border-border bg-background text-sm"
            placeholder="Describe the tool..."
          ></textarea>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-10 px-6 rounded-lg bg-primary text-primary-foreground font-medium disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Tool'}
          </button>
        </div>
      </form>
    </div>
  );
}
