import React from 'react';
import { notFound } from 'next/navigation';

export default async function PromptDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;

  // Mock data for Phase 13.4 UI foundation
  const item = {
    title: 'Customer Support Triager',
    type: 'WORKFLOW',
    description:
      'Automatically classifies incoming support tickets, assesses sentiment, fetches relevant documentation via GitHub MCP, and drafts a highly personalized response.',
    category: 'Customer Success',
    visibility: 'PUBLIC',
    pricing: 'FREE',
    latestReleaseVersion: '2.1.0',
    qualityScore: 98,
    optimizationScore: 95,
    manifest: {
      language: 'English',
      outputFormat: 'JSON Schema',
      modelCompatibility: ['claude-3.5-sonnet', 'gpt-4o'],
      mcpDependencies: ['github-mcp', 'zendesk-mcp'],
      variables: [
        { name: 'customer_ticket', type: 'string', required: true },
        { name: 'user_history', type: 'object', required: false },
      ],
    },
  };

  if (!item) notFound();

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-8 items-start mb-12">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs font-semibold px-2 py-1 bg-primary/10 text-primary rounded border border-primary/20">
              {item.type}
            </span>
            <span className="text-sm text-muted-foreground">
              Version {item.latestReleaseVersion}
            </span>
          </div>
          <h1 className="text-4xl font-bold mb-4">{item.title}</h1>
          <p className="text-xl text-muted-foreground mb-6 max-w-3xl">{item.description}</p>

          <div className="flex gap-3">
            <button className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors">
              Use in Playground
            </button>
            <button className="bg-muted text-foreground px-6 py-3 rounded-xl font-semibold hover:bg-muted/80 transition-colors">
              Fork Workflow
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-12">
          {/* Visual Execution Graph Placeholder */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Execution Graph</h2>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                Compiled via PromptCompiler
              </span>
            </div>
            <div className="w-full h-80 rounded-2xl border border-dashed border-border bg-card flex flex-col items-center justify-center text-muted-foreground relative overflow-hidden">
              {/* Visual Mock of Graph Nodes */}
              <div className="flex flex-col items-center gap-4">
                <div className="px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400 font-mono text-sm">
                  Receive Ticket
                </div>
                <div className="w-px h-6 bg-border"></div>
                <div className="flex gap-8">
                  <div className="px-4 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-400 font-mono text-sm">
                    Sentiment Analysis
                  </div>
                  <div className="px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400 font-mono text-sm">
                    Fetch Docs (MCP)
                  </div>
                </div>
                <div className="w-px h-6 bg-border"></div>
                <div className="px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-lg text-purple-400 font-mono text-sm">
                  Draft Response (Claude)
                </div>
              </div>
            </div>
          </section>

          {/* Variables */}
          <section>
            <h2 className="text-2xl font-bold mb-4">Variables</h2>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Name</th>
                    <th className="px-6 py-3 font-semibold">Type</th>
                    <th className="px-6 py-3 font-semibold">Required</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {item.manifest.variables.map((v) => (
                    <tr key={v.name} className="bg-card">
                      <td className="px-6 py-4 font-mono text-primary">{`{{${v.name}}}`}</td>
                      <td className="px-6 py-4">{v.type}</td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {v.required ? 'Yes' : 'No'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-8">
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-lg mb-4">Intelligence</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Quality Score</span>
                <span className="font-semibold text-green-500">{item.qualityScore} / 100</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Optimization</span>
                <span className="font-semibold text-green-500">{item.optimizationScore} / 100</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Output Format</span>
                <span className="font-mono text-xs">{item.manifest.outputFormat}</span>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-lg mb-4">Dependencies</h3>

            <div className="mb-4">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Models
              </div>
              <div className="flex flex-wrap gap-2">
                {item.manifest.modelCompatibility.map((m) => (
                  <span key={m} className="bg-muted px-2 py-1 rounded text-xs">
                    {m}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                MCP Servers
              </div>
              <div className="flex flex-wrap gap-2">
                {item.manifest.mcpDependencies.map((mcp) => (
                  <span
                    key={mcp}
                    className="bg-primary/10 text-primary px-2 py-1 rounded text-xs border border-primary/20"
                  >
                    {mcp}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
