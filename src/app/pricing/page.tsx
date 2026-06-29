import * as React from 'react';
import { PublicNav } from '@/components/layout/public-nav';
import { Footer } from '@/components/layout/footer';
import { GlassCard } from '@/components/shared/cards';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';

export const metadata = {
  title: 'Pricing - ToolHive',
  description: 'Simple, transparent pricing for individuals and teams.',
};

export default function PricingPage() {
  return (
    <>
      <PublicNav />
      <main className="flex min-h-screen flex-col pt-32 pb-24">
        <div className="container px-6 mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
              Simple, transparent pricing
            </h1>
            <p className="text-xl text-muted-foreground">
              Start building your AI productivity stack for free. Upgrade when you need more power.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Free Tier */}
            <GlassCard className="p-8 border-white/5 flex flex-col h-full">
              <h2 className="text-2xl font-bold mb-2">Hobby</h2>
              <p className="text-muted-foreground mb-6">
                Perfect for discovering tools and getting started.
              </p>
              <div className="mb-8">
                <span className="text-5xl font-extrabold">$0</span>
                <span className="text-muted-foreground">/ forever</span>
              </div>
              <ul className="space-y-4 mb-8 flex-grow">
                {[
                  'Access to public tool directory',
                  'Create up to 3 personal collections',
                  'Basic workflow templates',
                  'Community support',
                ].map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-3 text-sm text-muted-foreground"
                  >
                    <Icon name="Check" size={16} className="text-success shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Button className="w-full" variant="outline">
                Get Started Free
              </Button>
            </GlassCard>

            {/* Pro Tier */}
            <GlassCard className="p-8 border-primary/50 relative flex flex-col h-full shadow-[0_0_40px_-10px_rgba(59,130,246,0.3)] overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-blue-400" />
              <div className="absolute top-6 right-6 px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full">
                Most Popular
              </div>
              <h2 className="text-2xl font-bold mb-2">Pro</h2>
              <p className="text-muted-foreground mb-6">
                For professionals maximizing their AI workflow.
              </p>
              <div className="mb-8">
                <span className="text-5xl font-extrabold">$12</span>
                <span className="text-muted-foreground">/ month</span>
              </div>
              <ul className="space-y-4 mb-8 flex-grow">
                {[
                  'Everything in Hobby',
                  'Unlimited collections',
                  'Advanced AI workflow generation',
                  'API Access (10k req/mo)',
                  'Priority support',
                  'Early access to new features',
                ].map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-3 text-sm text-muted-foreground"
                  >
                    <Icon name="Check" size={16} className="text-primary shrink-0" />
                    <span className="font-medium text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button className="w-full">Upgrade to Pro</Button>
            </GlassCard>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
