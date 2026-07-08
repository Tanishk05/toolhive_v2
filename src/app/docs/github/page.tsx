import React from 'react';
import { connectToDatabase } from '@/lib/db/mongoose';
import { NewsArticle } from '@/models/NewsArticle';
import { UnifiedLandingTemplate } from '@/components/layout/UnifiedLandingTemplate';
import { EmptyState } from '@/components/shared/EmptyState';

// Revalidate every 60 seconds
export const revalidate = 60;

export default async function GitHubIntegrationPage() {
  await connectToDatabase();

  // Fetch some dynamic data based on the page context
  const dynamicData = await NewsArticle.find({ categories: 'GITHUB INTEGRATION' }).limit(3).lean();

  return (
    <UnifiedLandingTemplate
      hero={{
        title: 'GitHub Integration',
        description:
          'Discover the latest updates, resources, and integrations for GitHub Integration.',
        badge: 'GitHub Integration Hub',
        icon: 'GitBranch',
        accentBg: 'bg-slate-500/10',
        accentColor: 'text-slate-500',
      }}
      features={[
        {
          title: 'Premium Integration',
          description: 'Seamlessly connect and manage your operations.',
          icon: 'Zap',
        },
        {
          title: 'Real-time Analytics',
          description: 'Monitor your activity and scale with confidence.',
          icon: 'Activity',
        },
        {
          title: 'Enterprise Security',
          description: 'Bank-grade security and compliance out of the box.',
          icon: 'ShieldCheck',
        },
      ]}
      faqs={[
        {
          question: 'How do I get started?',
          answer: 'Simply sign up or log into your dashboard to access this feature.',
        },
        {
          question: 'Is this available on all plans?',
          answer: 'Yes, basic access is included for everyone.',
        },
      ]}
      cta={{
        title: 'Ready to dive in?',
        description: 'Join thousands of developers building the future of AI with ToolHive.',
        primaryLabel: 'Get Started for Free',
        primaryHref: '/register',
      }}
    >
      <div className="max-w-5xl mx-auto px-4">
        <h2 className="text-3xl font-bold mb-8">Latest in GitHub Integration</h2>
        {dynamicData.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {dynamicData.map((item: any, i) => (
              <div key={i} className="p-6 bg-card border border-border/50 rounded-2xl">
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.summary}</p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Gathering Intelligence"
            description="We are currently compiling the latest data and resources for GitHub Integration. Check back soon."
            icon="Search"
            suggestedActions={[
              { label: 'Explore Tools', href: '/tools', icon: 'Wrench' },
              { label: 'View Agents', href: '/agents', icon: 'Bot' },
            ]}
          />
        )}
      </div>
    </UnifiedLandingTemplate>
  );
}
