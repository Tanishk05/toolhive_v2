import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Explore MCP Servers | ToolHive',
  description:
    "Filter and search the world's largest directory of Model Context Protocol (MCP) servers.",
};

export default function MCPExplorePage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 shrink-0">
          <h2 className="font-bold text-lg mb-6">Filters</h2>

          <div className="mb-8">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Transport
            </h3>
            <div className="space-y-2">
              {['stdio', 'sse', 'http', 'websocket'].map((t) => (
                <label key={t} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="rounded border-border" />
                  {t}
                </label>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Language
            </h3>
            <div className="space-y-2">
              {['TypeScript', 'Python', 'Go', 'Rust'].map((l) => (
                <label key={l} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="rounded border-border" />
                  {l}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">Explore MCP Servers</h1>
            <select className="bg-background border border-border rounded-lg px-4 py-2 text-sm">
              <option>Most Popular</option>
              <option>Highest Security Score</option>
              <option>Recently Added</option>
            </select>
          </div>

          {/* Search Bar */}
          <div className="mb-8 relative">
            <input
              type="text"
              placeholder="Search for an MCP server..."
              className="w-full bg-muted/50 border border-border rounded-xl px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-8 rounded-2xl border border-dashed border-border flex items-center justify-center text-muted-foreground col-span-full h-64">
              Enter a search term to find MCP servers.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
