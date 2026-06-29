import React from 'react';
import Link from 'next/link';
import { Building, MapPin, Trophy, Star, GitFork } from 'lucide-react';

export default async function DeveloperProfilePage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;

  // Mock Developer Data
  const profile = {
    displayName: 'Alex Chen',
    slug: params.slug,
    bio: 'Principal AI Engineer | Open Source Maintainer | Building autonomous workflows.',
    organization: 'Acme Corp',
    location: 'San Francisco, CA',
    reputationScore: 12450,
    followers: 892,
    badges: ['Verified Creator', 'Top Contributor', 'MCP Expert'],
    skills: ['TypeScript', 'Python', 'LangGraph', 'Next.js'],
    favoriteModels: ['Claude 3.5 Sonnet', 'GPT-4o'],
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      {/* Header Banner */}
      <div className="w-full h-48 bg-gradient-to-r from-primary/20 to-blue-500/20 rounded-t-3xl relative mb-16">
        {/* Avatar */}
        <div className="absolute -bottom-12 left-8 w-24 h-24 bg-[#0d1117] rounded-2xl border-4 border-background flex items-center justify-center text-3xl font-bold text-white shadow-xl">
          {profile.displayName.charAt(0)}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
        {/* Left Sidebar (Profile Info) */}
        <aside className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">{profile.displayName}</h1>
            <div className="text-muted-foreground font-mono mb-4">@{profile.slug}</div>
            <p className="text-sm mb-4 leading-relaxed">{profile.bio}</p>

            <button className="w-full bg-primary text-primary-foreground py-2 rounded-xl font-semibold hover:bg-primary/90 transition-colors mb-4">
              Follow
            </button>

            <div className="flex gap-4 text-sm font-semibold mb-6">
              <div className="hover:text-primary cursor-pointer transition-colors">
                <span className="text-foreground">{profile.followers}</span>{' '}
                <span className="text-muted-foreground font-normal">followers</span>
              </div>
            </div>
          </div>

          <div className="space-y-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Building className="w-4 h-4" /> {profile.organization}
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" /> {profile.location}
            </div>
          </div>

          <div>
            <h3 className="font-bold text-foreground mb-3">Badges</h3>
            <div className="flex flex-wrap gap-2">
              {profile.badges.map((b) => (
                <span
                  key={b}
                  className="flex items-center gap-1 text-xs bg-yellow-500/10 text-yellow-600 border border-yellow-500/20 px-2 py-1 rounded-full font-semibold"
                >
                  <Trophy className="w-3 h-3" /> {b}
                </span>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="md:col-span-3 space-y-8">
          {/* Contribution Graph (Mock) */}
          <section className="bg-card border border-border p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Activity Matrix</h2>
              <div className="text-sm font-semibold text-primary">
                {profile.reputationScore} Reputation
              </div>
            </div>

            <div className="grid grid-cols-12 gap-2">
              {/* 12 months x 4 weeks = 48 cols mock */}
              {Array.from({ length: 48 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-2">
                  {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                    const intensity = Math.random();
                    let bg = 'bg-muted/50';
                    if (intensity > 0.8) bg = 'bg-primary';
                    else if (intensity > 0.5) bg = 'bg-primary/60';
                    else if (intensity > 0.2) bg = 'bg-primary/30';

                    return (
                      <div key={day} className={`w-full aspect-square rounded-sm ${bg}`}></div>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>

          {/* Published Projects/Workflows */}
          <section>
            <h2 className="text-2xl font-bold mb-6">Ecosystem Contributions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl border border-border bg-card hover:border-primary/50 transition-colors cursor-pointer">
                <div className="text-xs font-semibold px-2 py-1 bg-muted rounded text-muted-foreground w-max mb-3">
                  WORKFLOW
                </div>
                <h3 className="text-lg font-bold mb-2">Automated PR Reviewer</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  A multi-agent workflow that reads GitHub PRs and posts inline code reviews.
                </p>
                <div className="flex gap-4">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="w-3 h-3" /> 430
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <GitFork className="w-3 h-3" /> 82
                  </span>
                </div>
              </div>

              <div className="p-6 rounded-2xl border border-border bg-card hover:border-primary/50 transition-colors cursor-pointer">
                <div className="text-xs font-semibold px-2 py-1 bg-primary/10 text-primary rounded border border-primary/20 w-max mb-3">
                  MCP_SERVER
                </div>
                <h3 className="text-lg font-bold mb-2">PostgreSQL Data Context</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Read-only MCP server optimized for providing schema context to Claude.
                </p>
                <div className="flex gap-4">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="w-3 h-3" /> 1.2k
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <GitFork className="w-3 h-3" /> 310
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
