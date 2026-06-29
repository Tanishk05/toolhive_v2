import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Explore AI Agents | ToolHive',
  description: "Filter and search the world's largest directory of AI Agents.",
};

export default function AgentsExplorePage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 shrink-0">
          <h2 className="font-bold text-lg mb-6">Filters</h2>

          <div className="mb-8">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Framework
            </h3>
            <div className="space-y-2">
              {['LangGraph', 'CrewAI', 'AutoGen', 'OpenHands'].map((f) => (
                <label key={f} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="rounded border-border" />
                  {f}
                </label>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Capabilities
            </h3>
            <div className="space-y-2">
              {['Code Generation', 'Research', 'Marketing', 'Sales'].map((c) => (
                <label key={c} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="rounded border-border" />
                  {c}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">Explore Agents</h1>
            <select className="bg-background border border-border rounded-lg px-4 py-2 text-sm">
              <option>Most Popular</option>
              <option>Highest Rated</option>
              <option>Recently Added</option>
            </select>
          </div>

          {/* Search Bar */}
          <div className="mb-8 relative">
            <input
              type="text"
              placeholder="Search for an agent..."
              className="w-full bg-muted/50 border border-border rounded-xl px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Render Agent Cards here... placeholder for now */}
            <div className="p-8 rounded-2xl border border-dashed border-border flex items-center justify-center text-muted-foreground col-span-full h-64">
              No agents found matching your filters.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
