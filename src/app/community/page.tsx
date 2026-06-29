import React from 'react';
import Link from 'next/link';
import { ArrowUp, MessageSquare } from 'lucide-react';

export const metadata = {
  title: 'Community | ToolHive',
  description: 'The premier graph-native developer community for AI tools, models, and workflows.',
};

export default function CommunityFeedPage() {
  const posts = [
    {
      type: 'PROJECT',
      title: 'Open-Source Healthcare Agent built with LangGraph',
      author: '@med_tech_dev',
      upvotes: 342,
      replies: 45,
      tags: ['langgraph', 'healthcare', 'gpt-4o'],
    },
    {
      type: 'DISCUSSION',
      title: 'What is the optimal chunking strategy for RAG with Claude 3.5 Sonnet?',
      author: '@data_scientist',
      upvotes: 120,
      replies: 28,
      tags: ['rag', 'claude-3-5', 'embeddings'],
    },
    {
      type: 'TUTORIAL',
      title: 'Building a Multi-Modal Vision workflow with Slack MCP',
      author: '@toolhive_team',
      upvotes: 890,
      replies: 112,
      tags: ['mcp', 'slack', 'vision', 'tutorial'],
    },
    {
      type: 'QUESTION',
      title: 'How to bypass Upstash Ratelimit locally?',
      author: '@nextjs_dev',
      upvotes: 45,
      replies: 3,
      tags: ['nextjs', 'upstash', 'rate-limit'],
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 flex flex-col md:flex-row gap-8">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 shrink-0 space-y-6">
        <div className="bg-card border border-border rounded-xl p-4">
          <nav className="space-y-2">
            <div className="font-semibold text-primary px-3 py-2 bg-primary/10 rounded-lg cursor-pointer">
              Universal Feed
            </div>
            <div className="text-muted-foreground hover:text-foreground px-3 py-2 rounded-lg cursor-pointer transition-colors">
              Discussions
            </div>
            <div className="text-muted-foreground hover:text-foreground px-3 py-2 rounded-lg cursor-pointer transition-colors">
              Q&A
            </div>
            <div className="text-muted-foreground hover:text-foreground px-3 py-2 rounded-lg cursor-pointer transition-colors">
              Project Showcase
            </div>
            <div className="text-muted-foreground hover:text-foreground px-3 py-2 rounded-lg cursor-pointer transition-colors">
              Tutorials
            </div>
          </nav>
        </div>

        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="font-bold text-sm text-muted-foreground mb-3 uppercase tracking-wider">
            Top Tags
          </h3>
          <div className="flex flex-wrap gap-2">
            {['langchain', 'mcp', 'openai', 'agents', 'rag', 'nextjs'].map((t) => (
              <span
                key={t}
                className="text-xs bg-muted px-2 py-1 rounded text-muted-foreground cursor-pointer hover:bg-primary/20 hover:text-primary transition-colors"
              >
                #{t}
              </span>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Feed */}
      <main className="flex-1 space-y-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Universal Feed</h1>
          <button className="bg-primary text-primary-foreground px-6 py-2 rounded-xl font-semibold hover:bg-primary/90 transition-colors">
            New Post
          </button>
        </div>

        <div className="space-y-4">
          {posts.map((post, idx) => (
            <div
              key={idx}
              className="bg-card border border-border p-6 rounded-2xl hover:border-primary/50 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs font-semibold px-2 py-1 bg-muted rounded text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                  {post.type}
                </span>
                <span className="text-sm font-semibold text-foreground hover:underline">
                  {post.author}
                </span>
                <span className="text-xs text-muted-foreground">• 2h ago</span>
              </div>

              <h2 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                {post.title}
              </h2>

              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-2">
                  {post.tags.map((t) => (
                    <span key={t} className="text-xs text-muted-foreground">
                      #{t}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground font-semibold">
                  <span className="flex items-center gap-1 hover:text-green-500 transition-colors">
                    <ArrowUp className="w-4 h-4" /> {post.upvotes}
                  </span>
                  <span className="flex items-center gap-1 hover:text-blue-500 transition-colors">
                    <MessageSquare className="w-4 h-4" /> {post.replies}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Right Sidebar (Trending/Recommendations) */}
      <aside className="w-full md:w-80 shrink-0 space-y-6 hidden lg:block">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-bold text-lg mb-4">Trending Projects</h3>
          <ul className="space-y-4">
            <li>
              <div className="font-semibold text-sm hover:text-primary cursor-pointer transition-colors">
                Salesforce to Notion Sync via MCP
              </div>
              <div className="text-xs text-muted-foreground mt-1">by @enterprise_dev</div>
            </li>
            <li>
              <div className="font-semibold text-sm hover:text-primary cursor-pointer transition-colors">
                Local Whisper Transcription Pipeline
              </div>
              <div className="text-xs text-muted-foreground mt-1">by @audio_hacker</div>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
