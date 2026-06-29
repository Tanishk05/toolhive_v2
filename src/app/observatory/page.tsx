import React from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  TrendingUp,
  Activity,
  FileText,
  Star,
  TrendingDown,
  Circle,
  Shield,
  GitFork,
  ArrowUp,
  MessageSquare,
} from 'lucide-react';

export const metadata = {
  title: 'AI Observatory | ToolHive',
  description:
    "The world's most intelligent AI observatory. Monitor news, research, GitHub repos, benchmarks, and security advisories across the entire AI ecosystem.",
};

export default function ObservatoryPage() {
  const news = [
    {
      title: 'OpenAI announces GPT-5 with native multimodal reasoning',
      source: 'The Verge',
      importance: 9,
      sentiment: 'POSITIVE',
      time: '2h ago',
      categories: ['LLM', 'Multimodal'],
    },
    {
      title: 'Anthropic raises $4B Series D at $60B valuation',
      source: 'TechCrunch',
      importance: 8,
      sentiment: 'POSITIVE',
      time: '5h ago',
      categories: ['Funding', 'Enterprise'],
    },
    {
      title: 'Critical vulnerability found in popular MCP server package',
      source: 'GitHub Advisory',
      importance: 10,
      sentiment: 'NEGATIVE',
      time: '8h ago',
      categories: ['Security', 'MCP'],
    },
    {
      title: 'EU AI Act enforcement begins for high-risk systems',
      source: 'Reuters',
      importance: 7,
      sentiment: 'NEUTRAL',
      time: '12h ago',
      categories: ['Regulation', 'Compliance'],
    },
  ];

  const papers = [
    {
      title: 'Chain-of-Agents: Large Language Models Can Self-Organize',
      authors: 'Google DeepMind',
      conference: 'NeurIPS 2025',
      citations: 342,
    },
    {
      title: 'Scaling Test-Time Compute with Verifiable Reward Models',
      authors: 'Anthropic Research',
      conference: 'ICML 2026',
      citations: 128,
    },
    {
      title: 'MCP-Bench: Evaluating Model Context Protocol Servers',
      authors: 'ToolHive Labs',
      conference: 'Preprint',
      citations: 45,
    },
  ];

  const repos = [
    { name: 'langchain-ai/langgraph', stars: 42300, trend: '+1.2k this week', type: 'FRAMEWORK' },
    { name: 'anthropics/anthropic-sdk-python', stars: 18500, trend: '+800 this week', type: 'SDK' },
    {
      name: 'modelcontextprotocol/servers',
      stars: 95200,
      trend: '+3.5k this week',
      type: 'MCP_SERVER',
    },
  ];

  const advisories = [
    {
      title: 'CVE-2026-4521: Remote code execution in MCP stdio transport',
      severity: 'CRITICAL',
      affected: 3,
    },
    {
      title: 'CVE-2026-3892: Information disclosure in embedding cache',
      severity: 'HIGH',
      affected: 12,
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      {/* Hero */}
      <div className="text-center max-w-4xl mx-auto mb-16">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
          AI <span className="text-primary">Observatory</span>
        </h1>
        <p className="text-xl text-muted-foreground">
          The world&apos;s most intelligent AI ecosystem monitor. News, research, GitHub,
          benchmarks, and security — all connected.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Column: News + Research */}
        <div className="lg:col-span-2 space-y-10">
          {/* Breaking Intelligence */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Breaking Intelligence</h2>
              <Link
                href="/observatory/news"
                className="text-primary hover:underline text-sm font-semibold"
              >
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {news.map((item, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl border border-border bg-card hover:border-primary/50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded ${
                        item.sentiment === 'POSITIVE'
                          ? 'bg-green-500/10 text-green-500'
                          : item.sentiment === 'NEGATIVE'
                            ? 'bg-red-500/10 text-red-500'
                            : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {item.sentiment === 'POSITIVE' ? (
                        <TrendingUp size={12} />
                      ) : item.sentiment === 'NEGATIVE' ? (
                        <TrendingDown size={12} />
                      ) : (
                        <Circle size={12} />
                      )}{' '}
                      {item.source}
                    </span>
                    <span className="text-xs text-muted-foreground">{item.time}</span>
                    <div className="ml-auto flex items-center gap-1">
                      {Array.from({ length: Math.min(item.importance, 5) }).map((_, i) => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                      ))}
                    </div>
                  </div>
                  <h3 className="text-lg font-bold group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex gap-2 mt-3">
                    {item.categories.map((c) => (
                      <span
                        key={c}
                        className="text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Research Papers */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Research Intelligence</h2>
              <Link
                href="/observatory/research"
                className="text-primary hover:underline text-sm font-semibold"
              >
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {papers.map((paper, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl border border-border bg-card hover:border-primary/50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 bg-blue-500/10 text-blue-400 rounded">
                      <FileText size={12} /> {paper.conference}
                    </span>
                    <span className="text-xs text-muted-foreground ml-auto font-mono">
                      {paper.citations} citations
                    </span>
                  </div>
                  <h3 className="text-lg font-bold group-hover:text-primary transition-colors">
                    {paper.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">{paper.authors}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sidebar */}
        <aside className="space-y-8">
          {/* Security Advisories */}
          <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-5">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <ShieldAlert className="text-red-500 w-5 h-5" /> Security Advisories
            </h3>
            <div className="space-y-4">
              {advisories.map((adv, idx) => (
                <div key={idx} className="cursor-pointer group">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`text-xs font-bold px-2 py-1 rounded ${
                        adv.severity === 'CRITICAL'
                          ? 'bg-red-500/20 text-red-500'
                          : 'bg-orange-500/20 text-orange-500'
                      }`}
                    >
                      {adv.severity}
                    </span>
                    <span className="text-xs text-muted-foreground">{adv.affected} affected</span>
                  </div>
                  <p className="text-sm font-semibold group-hover:text-primary transition-colors">
                    {adv.title}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Trending Repos */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <TrendingUp className="text-orange-500 w-5 h-5" /> Trending Repositories
            </h3>
            <div className="space-y-4">
              {repos.map((repo, idx) => (
                <div key={idx} className="cursor-pointer group">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold font-mono group-hover:text-primary transition-colors">
                      {repo.name}
                    </span>
                    <span className="text-xs bg-muted px-2 py-1 rounded text-muted-foreground">
                      {repo.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Star size={12} /> {repo.stars.toLocaleString()}
                    </span>
                    <span className="text-green-500 font-semibold">{repo.trend}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ecosystem Pulse */}
          <div className="bg-[#0d1117] border border-border rounded-2xl p-5">
            <h3 className="font-bold text-lg mb-4 text-white flex items-center gap-2">
              <Activity className="text-blue-500 w-5 h-5" /> Ecosystem Pulse
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Models tracked</span>
                <span className="font-mono text-green-400">1,247</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">MCP Servers</span>
                <span className="font-mono text-blue-400">3,891</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Active agents</span>
                <span className="font-mono text-purple-400">12,403</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">News ingested (24h)</span>
                <span className="font-mono text-yellow-400">342</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Papers indexed</span>
                <span className="font-mono text-orange-400">89,210</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
