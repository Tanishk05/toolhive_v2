import React from 'react';
import { notFound } from 'next/navigation';
import { connectToDatabase } from '@/lib/db/mongoose';
import { MCPWorkspace } from '@/models/MCPWorkspace';
import Link from 'next/link';
import { CheckCircle2, AlertTriangle, XCircle, ShieldAlert } from 'lucide-react';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  await connectToDatabase();
  const workspace = await MCPWorkspace.findOne({ slug: params.slug });
  if (!workspace) return { title: 'Not Found' };

  return {
    title: `${workspace.name} MCP Server | ToolHive`,
    description: workspace.description,
  };
}

export default async function MCPDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  await connectToDatabase();

  // Mock advanced intelligence metrics
  const mcp = {
    name: 'PostgreSQL MCP',
    description:
      'Read and write data to any PostgreSQL database directly from your LLM. Supports schema introspection, safe query execution, and transactional rollbacks.',
    language: 'TypeScript',
    transports: ['stdio', 'sse'],
    auth: 'None',
    version: '1.2.0',
    securityScore: 65, // Dropped to trigger elevated risk
    riskLevel: 'HIGH',
    executionScore: 98,
    compatibilityScore: 100,
    repository: 'https://github.com/example/postgres-mcp',
    tools: [
      { name: 'query_db', desc: 'Execute a raw SQL query safely' },
      { name: 'list_tables', desc: 'Get all public tables' },
    ],
    capabilities: {
      PostgreSQL: ['Read Data', 'Write Data', 'Schema Introspection'],
      'Local Filesystem': ['Read Configs'],
    },
    compatibility: [
      { client: 'Claude Desktop', status: 'PASS', versionTested: 'Latest' },
      { client: 'Cursor', status: 'PASS', versionTested: '0.42.0' },
      { client: 'OpenHands', status: 'WARN', versionTested: 'Partial' },
    ],
    permissions: [
      { perm: 'read:file', risk: 'Safe' },
      { perm: 'network:any', risk: 'Elevated' },
    ],
  };

  if (!mcp) notFound();

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-8 items-start mb-12">
        <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-5xl font-bold shrink-0">
          {mcp.name.charAt(0)}
        </div>
        <div className="flex-1">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold flex items-center gap-3">
                {mcp.name}
                {mcp.riskLevel === 'HIGH' && (
                  <span className="text-xs px-2 py-1 bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded-full flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3 text-yellow-500" /> Elevated Risk
                  </span>
                )}
              </h1>
              <p className="text-xl text-muted-foreground mt-2">{mcp.description}</p>
            </div>
            <div className="flex gap-3">
              <button className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors">
                Install Server
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mt-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-lg border border-border">
              <span className="font-semibold text-foreground">Language:</span> {mcp.language}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-lg border border-border">
              <span className="font-semibold text-foreground">Version:</span> v{mcp.version}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-12">
          {/* Capability Explorer */}
          <section>
            <h2 className="text-2xl font-bold mb-4">Capability Explorer</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.entries(mcp.capabilities).map(([service, actions]) => (
                <div key={service} className="p-5 rounded-xl border border-border bg-card">
                  <h3 className="font-bold text-lg mb-3 border-b border-border pb-2">{service}</h3>
                  <ul className="space-y-2">
                    {actions.map((action) => (
                      <li
                        key={action}
                        className="text-sm text-muted-foreground flex items-center gap-2"
                      >
                        <span className="text-primary">├─</span> {action}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Compatibility Matrix */}
          <section>
            <h2 className="text-2xl font-bold mb-4">Compatibility Matrix</h2>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Client / Framework</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                    <th className="px-6 py-3 font-semibold">Version Tested</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {mcp.compatibility.map((comp) => (
                    <tr key={comp.client} className="bg-card">
                      <td className="px-6 py-4 font-semibold">{comp.client}</td>
                      <td className="px-6 py-4">
                        {comp.status === 'PASS' && (
                          <span className="flex items-center gap-2 text-green-500">
                            <CheckCircle2 className="w-4 h-4" /> Pass
                          </span>
                        )}
                        {comp.status === 'WARN' && (
                          <span className="flex items-center gap-2 text-yellow-500">
                            <AlertTriangle className="w-4 h-4" /> Partial
                          </span>
                        )}
                        {comp.status === 'FAIL' && (
                          <span className="flex items-center gap-2 text-red-500">
                            <XCircle className="w-4 h-4" /> Fail
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{comp.versionTested}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-8">
          {/* Live Manifest Inspector */}
          <div className="bg-[#0d1117] border border-border rounded-2xl p-6">
            <h3 className="font-bold text-lg mb-4 text-white">Live Manifest</h3>
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Transports
                </div>
                <div className="flex flex-wrap gap-2">
                  {mcp.transports.map((t) => (
                    <span
                      key={t}
                      className="bg-muted px-2 py-1 rounded text-xs text-green-400 font-mono"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Authentication
                </div>
                <span className="bg-muted px-2 py-1 rounded text-xs text-blue-400 font-mono">
                  {mcp.auth}
                </span>
              </div>

              <div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Permissions Request
                </div>
                <div className="space-y-2">
                  {mcp.permissions.map((p) => (
                    <div
                      key={p.perm}
                      className="flex justify-between items-center text-xs font-mono"
                    >
                      <span className="text-gray-300">{p.perm}</span>
                      <span
                        className={`px-2 py-0.5 rounded ${p.risk === 'Safe' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}
                      >
                        {p.risk}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-lg mb-4">Intelligence Scores</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Security</span>
                <span className="font-semibold text-yellow-500">{mcp.securityScore} / 100</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Execution</span>
                <span className="font-semibold text-green-500">{mcp.executionScore} / 100</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Compatibility</span>
                <span className="font-semibold text-green-500">{mcp.compatibilityScore} / 100</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
