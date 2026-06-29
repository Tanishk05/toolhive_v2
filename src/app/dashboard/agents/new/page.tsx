'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AgentBuilderPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('identity');
  const [formData, setFormData] = useState({
    name: '',
    tagline: '',
    description: '',
    framework: 'CrewAI',
    models: [] as string[],
    capabilities: [] as string[],
    pricing: 'FREE',
    license: 'MIT',
  });

  const handlePublish = async () => {
    // In a real app, we would translate formData into a formal Blueprint structure here
    const blueprint = {
      version: '1.0.0',
      nodes: [{ id: 'node_1', type: 'LLM', data: { model: formData.models[0] || 'gpt-4o' } }],
      edges: [],
    };

    const payload = { ...formData, blueprint };

    try {
      const res = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        router.push(`/agents/${data.data.slug}`);
      }
    } catch (error) {
      console.error('Failed to publish agent', error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Agent Builder</h1>
          <p className="text-muted-foreground mt-1">Configure and publish your autonomous agent.</p>
        </div>
        <div className="flex gap-4">
          <button className="bg-muted text-foreground px-6 py-2 rounded-lg font-semibold hover:bg-muted/80 transition-colors">
            Save Draft
          </button>
          <button
            onClick={handlePublish}
            className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
          >
            Publish Agent
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Navigation Sidebar */}
        <aside className="w-64 shrink-0 hidden md:block">
          <div className="flex flex-col gap-2">
            {[
              { id: 'identity', label: '1. Identity & Profile' },
              { id: 'blueprint', label: '2. Graph Blueprint' },
              { id: 'skills', label: '3. Skills & Capabilities' },
              { id: 'market', label: '4. Market Listing' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`text-left px-4 py-3 rounded-lg font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary/10 text-primary'
                    : 'hover:bg-muted text-muted-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Builder Canvas / Form */}
        <div className="flex-1 bg-card border border-border rounded-2xl p-8 min-h-[600px]">
          {activeTab === 'identity' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Identity</h2>

              <div>
                <label className="block text-sm font-semibold mb-2">Agent Name</label>
                <input
                  type="text"
                  className="w-full bg-background border border-border rounded-lg px-4 py-3"
                  placeholder="e.g. CodeReviewBot"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Tagline</label>
                <input
                  type="text"
                  className="w-full bg-background border border-border rounded-lg px-4 py-3"
                  placeholder="A short, catchy description"
                  value={formData.tagline}
                  onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Full Description</label>
                <textarea
                  className="w-full bg-background border border-border rounded-lg px-4 py-3 h-32"
                  placeholder="Describe what your agent does, how it works, and who it's for."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
            </div>
          )}

          {activeTab === 'blueprint' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Blueprint Configuration</h2>
                <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">
                  Under Construction: Visual Canvas
                </span>
              </div>
              <p className="text-muted-foreground mb-6">
                Configure the core models and framework for your agent. In future versions, this
                will be a visual node editor.
              </p>

              <div>
                <label className="block text-sm font-semibold mb-2">Agent Framework</label>
                <select
                  className="w-full bg-background border border-border rounded-lg px-4 py-3"
                  value={formData.framework}
                  onChange={(e) => setFormData({ ...formData, framework: e.target.value })}
                >
                  <option>CrewAI</option>
                  <option>LangGraph</option>
                  <option>AutoGen</option>
                  <option>OpenHands</option>
                  <option>Custom</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Primary LLM Node</label>
                <select
                  className="w-full bg-background border border-border rounded-lg px-4 py-3"
                  onChange={(e) => setFormData({ ...formData, models: [e.target.value] })}
                >
                  <option>gpt-4o</option>
                  <option>claude-3.5-sonnet</option>
                  <option>gemini-1.5-pro</option>
                  <option>llama-3-70b</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'market' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Market Listing</h2>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold mb-2">Pricing Model</label>
                  <select
                    className="w-full bg-background border border-border rounded-lg px-4 py-3"
                    value={formData.pricing}
                    onChange={(e) => setFormData({ ...formData, pricing: e.target.value })}
                  >
                    <option value="FREE">Free / Open Source</option>
                    <option value="PAID">Paid (One-time)</option>
                    <option value="SUBSCRIPTION">Subscription</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">License</label>
                  <select
                    className="w-full bg-background border border-border rounded-lg px-4 py-3"
                    value={formData.license}
                    onChange={(e) => setFormData({ ...formData, license: e.target.value })}
                  >
                    <option>MIT</option>
                    <option>Apache 2.0</option>
                    <option>GPLv3</option>
                    <option>Proprietary</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
