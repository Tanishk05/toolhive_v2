import React from 'react';
import { notFound } from 'next/navigation';

export default async function ModelDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;

  // Mock data for Phase 13.5 UI foundation
  const item = {
    name: 'Claude 3.5 Sonnet',
    type: 'LLM',
    provider: 'Anthropic',
    description:
      "Anthropic's most intelligent and capable model, balancing speed and reasoning for complex tasks like coding and multi-step workflows.",
    visibility: 'PUBLIC',
    pricingModel: 'PAY_AS_YOU_GO',
    latestReleaseVersion: '2024-06-20',
    overallScore: 98,
    manifest: {
      contextWindow: 200000,
      maxOutputTokens: 8192,
      features: {
        streaming: true,
        functionCalling: true,
        visionSupport: true,
        jsonMode: true,
      },
      pricing: {
        inputTokensPerMillion: 3.0,
        outputTokensPerMillion: 15.0,
      },
    },
    benchmarks: [
      { metric: 'MMLU', value: 88.7, max: 100 },
      { metric: 'HumanEval', value: 92.0, max: 100 },
      { metric: 'Latency (TTFT)', value: 210, max: 1000, unit: 'ms' },
      { metric: 'Throughput', value: 75, max: 150, unit: 't/s' },
    ],
  };

  if (!item) notFound();

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-8 items-start mb-12">
        <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-5xl font-bold shrink-0">
          {item.provider.charAt(0)}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs font-semibold px-2 py-1 bg-primary/10 text-primary rounded border border-primary/20">
              {item.type}
            </span>
            <span className="text-xs font-semibold px-2 py-1 bg-muted text-muted-foreground rounded">
              {item.provider}
            </span>
            <span className="text-sm text-muted-foreground">v{item.latestReleaseVersion}</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">{item.name}</h1>
          <p className="text-xl text-muted-foreground mb-6 max-w-3xl">{item.description}</p>

          <div className="flex gap-3">
            <button className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors">
              Open API Playground
            </button>
            <button className="bg-muted text-foreground px-6 py-3 rounded-xl font-semibold hover:bg-muted/80 transition-colors">
              View API Docs
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-12">
          {/* Benchmarks Dashboard */}
          <section>
            <h2 className="text-2xl font-bold mb-6">Benchmark Dashboard</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {item.benchmarks.map((b) => (
                <div
                  key={b.metric}
                  className="p-5 rounded-xl border border-border bg-card flex flex-col"
                >
                  <span className="text-sm text-muted-foreground mb-2">{b.metric}</span>
                  <div className="text-2xl font-bold font-mono text-primary mt-auto">
                    {b.value}
                    {b.unit || ''}
                  </div>
                  {/* Visual Bar */}
                  <div className="w-full bg-muted h-1.5 rounded-full mt-3 overflow-hidden">
                    <div
                      className="bg-primary h-full rounded-full"
                      style={{ width: `${(b.value / b.max) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Pricing Intelligence */}
          <section>
            <h2 className="text-2xl font-bold mb-4">Pricing Intelligence</h2>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Cost Type</th>
                    <th className="px-6 py-3 font-semibold">Price per 1M Tokens</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr className="bg-card">
                    <td className="px-6 py-4 font-semibold text-muted-foreground">Input Tokens</td>
                    <td className="px-6 py-4 font-mono text-foreground">
                      ${item.manifest.pricing.inputTokensPerMillion.toFixed(2)}
                    </td>
                  </tr>
                  <tr className="bg-card">
                    <td className="px-6 py-4 font-semibold text-muted-foreground">Output Tokens</td>
                    <td className="px-6 py-4 font-mono text-foreground">
                      ${item.manifest.pricing.outputTokensPerMillion.toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-8">
          <div className="bg-[#0d1117] border border-border rounded-2xl p-6">
            <h3 className="font-bold text-lg mb-4 text-white">Capabilities</h3>
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Context Window
                </div>
                <div className="font-mono text-green-400 text-lg">
                  {item.manifest.contextWindow.toLocaleString()}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Max Output
                </div>
                <div className="font-mono text-blue-400 text-lg">
                  {item.manifest.maxOutputTokens.toLocaleString()}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Feature Support
                </div>
                <div className="space-y-2">
                  {Object.entries(item.manifest.features).map(([key, supported]) => (
                    <div key={key} className="flex justify-between items-center text-sm">
                      <span className="text-gray-300 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      {supported ? (
                        <span className="text-green-500">✅</span>
                      ) : (
                        <span className="text-muted-foreground">❌</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-lg mb-4">Ecosystem Intelligence</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Platform Score</span>
                <span className="font-semibold text-green-500">{item.overallScore} / 100</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
